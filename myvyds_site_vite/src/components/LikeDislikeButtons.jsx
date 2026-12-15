import { useState } from 'react';

import { isLoggedInMyvyds, getUsername, buildFullURL, parseJSONTextWithBigInt, getUsernameSessionIdForm, isOkResponseCode, redirectToPage, getSessionId, findBigN } from '../misc_functions.js';

export function LikeDislikeButtons({ is_logged_in = false, login_endpoint = "/login.html", onClickLike, onClickDislike, num_likes, num_dislikes, liked = false, disliked = false }) {
  let like_icon = liked ? '/thumbs-up-solid.svg' : '/thumbs-up-regular.svg';
  let dislike_icon = disliked ? '/thumbs-down-solid.svg' : '/thumbs-down-regular.svg';
  return (
    <>
      <div className="like-dislike-buttons-container">
        <button onClick={(e) => {
          e.preventDefault();
          if (!is_logged_in) {
            redirectToPage(login_endpoint);
            return;
          }
          onClickLike(e);
        }}><img src={like_icon} alt="Like icon" />{num_likes}</button>
        <button onClick={(e) => {
          e.preventDefault();
          if (!is_logged_in) {
            redirectToPage(login_endpoint);
            return;
          }
          onClickDislike(e);
        }}><img src={dislike_icon} alt="Dislike icon" />{num_dislikes}</button>
      </div>
    </>
  );
}

export function VideoLikeDislikeButtons({ video_id }) {
  let is_logged_in = isLoggedInMyvyds();
  let user_id = is_logged_in ? getUsername() : undefined;

  //Get vote data: 
  let [vote_data, setVoteData] = useState(undefined);
  let is_vote_data_set = vote_data != undefined;
  let num_likes;
  let num_dislikes;
  if (is_vote_data_set) {
    num_likes = vote_data.likes;
    num_dislikes = vote_data.dislikes;
  } else {
    num_likes = 0;
    num_dislikes = 0;

    {
      //Fetch vote data:
      console.log(`Getting vote data for the video with the video_id: ${video_id}`);
      let xhr = new XMLHttpRequest();
      let endpoint_url = `/video/basic_info?v=${video_id}`;
      xhr.open("GET", buildFullURL(endpoint_url), true);
      xhr.onload = () => {
        if (!isOkResponseCode(xhr.status)) {
          console.error(`Error: Failed to get like/dislike data from API server (endpoint_url = "${endpoint_url}", xhr.status = ${xhr.status}). `);
          return;
        }
        setVoteData(parseJSONTextWithBigInt(xhr.responseText));
      };
      xhr.send();
    }
  }

  //Get user's liked and disliked videos: 
  let [user_lv, setUserLikedVideos] = useState(undefined);
  let [user_dv, setUserDislikedVideos] = useState(undefined);
  let is_user_lv_set = user_lv != undefined;
  let is_user_dv_set = user_dv != undefined;
  let liked;
  let disliked;

  if (is_user_lv_set) {
    // liked = user_lv.liked_videos.indexOf(BigInt.asUintN(64, BigInt(video_id))) >= 0;
    liked = findBigN(user_lv.liked_videos, BigInt.asUintN(64, BigInt(video_id))) >= 0;
  } else {
    liked = false;

    if (is_logged_in) {
      //Fetch user's liked videos: 
      console.log(`Getting the current user's list of liked videos. `);
      let xhr = new XMLHttpRequest();
      let endpoint_url = `/user/get_liked_videos`;
      xhr.open("POST", buildFullURL(endpoint_url), true);
      xhr.onload = () => {
        if (!isOkResponseCode(xhr.status)) {
          let username = getUsername();
          let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
          console.error(`Error: Failed to get user's video like data from API server (endpoint_url = "${endpoint_url}", xhr.status = ${xhr.status}), username = "${username}", session_id defined: ${session_id_defined}. `);
          return;
        }
        setUserLikedVideos(parseJSONTextWithBigInt(xhr.responseText));
      };
      xhr.send(getUsernameSessionIdForm());
    }
  }

  if (is_user_dv_set) {
    // disliked = user_dv.disliked_videos.indexOf(BigInt.asUintN(64, BigInt(video_id))) >= 0;
    disliked = findBigN(user_dv.disliked_videos, BigInt.asUintN(64, BigInt(video_id))) >= 0;
  } else {
    disliked = false;

    if (is_logged_in) {
      //Fetch user's disliked videos: 
      console.log(`Getting the current user's list of disliked videos. `);
      let xhr = new XMLHttpRequest();
      let endpoint_url = `/user/get_disliked_videos`;
      xhr.open("POST", buildFullURL(endpoint_url), true);
      xhr.onload = () => {
        if (!isOkResponseCode(xhr.status)) {
          let username = getUsername();
          let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
          console.error(`Error: Failed to get user's video dislike data from API server (endpoint_url = "${endpoint_url}", xhr.status = ${xhr.status}), username = "${username}", session_id defined: ${session_id_defined}. `);
          return;
        }
        setUserDislikedVideos(parseJSONTextWithBigInt(xhr.responseText));
      };
      xhr.send(getUsernameSessionIdForm());
    }
  }

  let forceRerenderAndRefetch = () => {
    //Force the rerender of the component and the refetching of the vote data and list of user's liked and disliked videos. 
    console.log(`Forcing rerender and refetch of data for the VideoLikeDislikeButtons component (video_id = ${video_id}). `);
    setVoteData(undefined);
    setUserLikedVideos(undefined);
    setUserDislikedVideos(undefined);
  }
  let likeVideo = (vid_id) => {
    let xhr = new XMLHttpRequest();
    let endpoint_url = `/video/like?v=${vid_id}`;
    xhr.open("POST", buildFullURL(endpoint_url), false);
    xhr.send(getUsernameSessionIdForm());
    if (!isOkResponseCode(xhr.status)) {
      let username = getUsername();
      let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
      console.error(`Error: Failed to like the specified video (endpoint_url = "${endpoint_url}", video_id = ${vid_id}, username = ${username}, session_id defined: ${session_id_defined}). `);
    }
  };
  let dislikeVideo = (vid_id) => {
    let xhr = new XMLHttpRequest();
    let endpoint_url = `/video/dislike?v=${vid_id}`;
    xhr.open("POST", buildFullURL(endpoint_url), false);
    xhr.send(getUsernameSessionIdForm());
    if (!isOkResponseCode(xhr.status)) {
      let username = getUsername();
      let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
      console.error(`Error: Failed to dislike the specified video (endpoint_url = "${endpoint_url}", video_id = ${vid_id}, username = ${username}, session_id defined: ${session_id_defined}). `);
    }
  };
  let unlikeVideo = (vid_id) => {
    let xhr = new XMLHttpRequest();
    let endpoint_url = `/video/unlike?v=${vid_id}`;
    xhr.open("POST", buildFullURL(endpoint_url), false);
    xhr.send(getUsernameSessionIdForm());
    if (!isOkResponseCode(xhr.status)) {
      let username = getUsername();
      let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
      console.error(`Error: Failed to unlike the specified video (endpoint_url = "${endpoint_url}", video_id = ${vid_id}, username = ${username}, session_id defined: ${session_id_defined}). `);
    }
  };
  let undislikeVideo = (vid_id) => {
    let xhr = new XMLHttpRequest();
    let endpoint_url = `/video/undislike?v=${vid_id}`;
    xhr.open("POST", buildFullURL(endpoint_url), false);
    xhr.send(getUsernameSessionIdForm());
    if (!isOkResponseCode(xhr.status)) {
      let username = getUsername();
      let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
      console.error(`Error: Failed to undislike the specified video (endpoint_url = "${endpoint_url}", video_id = ${vid_id}, username = ${username}, session_id defined: ${session_id_defined}). `);
    }
  };
  let onClickLike = () => {
    console.log(`Clicked the like button for the video with the video_id: ${video_id}`);
    if (!liked) {
      //Like the video: 
      likeVideo(video_id);
    } else {
      //Remove the like for the video: 
      unlikeVideo(video_id);
    }

    forceRerenderAndRefetch();
  };
  let onClickDislike = () => {
    console.log(`Clicked the dislike button for the video with the video_id: ${video_id}`);
    if (!disliked) {
      //Dislike the video: 
      dislikeVideo(video_id);
    } else {
      //Remove the dislike for the video: 
      undislikeVideo(video_id);
    }

    forceRerenderAndRefetch();
  };

  return (
    <>
      <LikeDislikeButtons is_logged_in={is_logged_in} num_likes={num_likes} num_dislikes={num_dislikes} liked={liked} disliked={disliked} onClickLike={onClickLike} onClickDislike={onClickDislike} />
    </>
  );
}

export function CommentLikeDislikeButtons({ comment_id }) {
  let is_logged_in = isLoggedInMyvyds();
  let user_id = is_logged_in ? getUsername() : undefined;

  //Get vote data: 
  let [vote_data, setVoteData] = useState(undefined);
  let is_vote_data_set = vote_data != undefined;
  let num_likes;
  let num_dislikes;
  if (is_vote_data_set) {
    num_likes = vote_data.num_likes;
    num_dislikes = vote_data.num_dislikes;
  } else {
    num_likes = 0;
    num_dislikes = 0;

    {
      //Fetch vote data:
      console.log(`Getting vote data for the comment with the comment_id: ${comment_id}`);
      let xhr = new XMLHttpRequest();
      let endpoint_url = `/comment/get_votes?comment_id=${comment_id}`;
      xhr.open("GET", buildFullURL(endpoint_url), true);
      xhr.onload = () => {
        if (!isOkResponseCode(xhr.status)) {
          console.error(`Error: Failed to get like/dislike data from API server (endpoint_url = "${endpoint_url}", xhr.status = ${xhr.status}). `);
          return;
        }
        setVoteData(parseJSONTextWithBigInt(xhr.responseText));
      };
      xhr.send();
    }
  }

  //Get user's liked and disliked comments: 
  let [user_lc, setUserLikedComments] = useState(undefined);
  let [user_dc, setUserDislikedComments] = useState(undefined);
  let is_user_lc_set = user_lc != undefined;
  let is_user_dc_set = user_dc != undefined;
  let liked;
  let disliked;

  if (is_user_lc_set) {
    // liked = user_lc.liked_comments.indexOf(BigInt.asUintN(64, BigInt(comment_id))) >= 0;
    liked = findBigN(user_lc.liked_comments, BigInt.asUintN(64, BigInt(comment_id))) >= 0;
  } else {
    liked = false;

    if (is_logged_in) {
      //Fetch user's liked comments: 
      console.log(`Getting the current user's list of liked comments. `);
      let xhr = new XMLHttpRequest();
      let endpoint_url = `/user/get_liked_comments`;
      xhr.open("POST", buildFullURL(endpoint_url), true);
      xhr.onload = () => {
        if (!isOkResponseCode(xhr.status)) {
          let username = getUsername();
          let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
          console.error(`Error: Failed to get user's comment like data from API server (endpoint_url = "${endpoint_url}", xhr.status = ${xhr.status}), username = "${username}", session_id defined: ${session_id_defined}. `);
          return;
        }
        setUserLikedComments(parseJSONTextWithBigInt(xhr.responseText));
      };
      xhr.send(getUsernameSessionIdForm());
    }
  }

  if (is_user_dc_set) {
    // disliked = user_dc.disliked_comments.indexOf(BigInt.asUintN(64, BigInt(comment_id))) >= 0;
    disliked = findBigN(user_dc.disliked_comments, BigInt.asUintN(64, BigInt(comment_id))) >= 0;
  } else {
    disliked = false;

    if (is_logged_in) {
      //Fetch user's disliked comments: 
      console.log(`Getting the current user's list of disliked comments. `);
      console.error("Not implemented!");
      let xhr = new XMLHttpRequest();
      let endpoint_url = `/user/get_disliked_comments`;
      xhr.open("POST", buildFullURL(endpoint_url), true);
      xhr.onload = () => {
        if (!isOkResponseCode(xhr.status)) {
          let username = getUsername();
          let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
          console.error(`Error: Failed to get user's comment dislike data from API server (endpoint_url = "${endpoint_url}", xhr.status = ${xhr.status}), username = "${username}", session_id defined: ${session_id_defined}. `);
          return;
        }
        setUserDislikedComments(parseJSONTextWithBigInt(xhr.responseText));
      };
      xhr.send(getUsernameSessionIdForm());
    }
  }

  let forceRerenderAndRefetch = () => {
    //Force the rerender of the component and the refetching of the vote data and list of user's liked and disliked comments. 
    console.log(`Forcing rerender and refetch of data for the commentLikeDislikeButtons component (comment_id = ${comment_id}). `);
    setVoteData(undefined);
    setUserLikedComments(undefined);
    setUserDislikedComments(undefined);
  }
  let likeComment = (comm_id) => {
    let xhr = new XMLHttpRequest();
    let endpoint_url = `/comment/like?comment_id=${comm_id}`;
    xhr.open("POST", buildFullURL(endpoint_url), false);
    xhr.send(getUsernameSessionIdForm());
    if (!isOkResponseCode(xhr.status)) {
      let username = getUsername();
      let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
      console.error(`Error: Failed to like the specified comment (endpoint_url = "${endpoint_url}", comment_id = ${comm_id}, username = ${username}, session_id defined: ${session_id_defined}). `);
    }
  };
  let dislikeComment = (comm_id) => {
    let xhr = new XMLHttpRequest();
    let endpoint_url = `/comment/dislike?comment_id=${comm_id}`;
    xhr.open("POST", buildFullURL(endpoint_url), false);
    xhr.send(getUsernameSessionIdForm());
    if (!isOkResponseCode(xhr.status)) {
      let username = getUsername();
      let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
      console.error(`Error: Failed to dislike the specified comment (endpoint_url = "${endpoint_url}", comment_id = ${comm_id}, username = ${username}, session_id defined: ${session_id_defined}). `);
    }
  };
  let unlikeComment = (comm_id) => {
    let xhr = new XMLHttpRequest();
    let endpoint_url = `/comment/unlike?comment_id=${comm_id}`;
    xhr.open("POST", buildFullURL(endpoint_url), false);
    xhr.send(getUsernameSessionIdForm());
    if (!isOkResponseCode(xhr.status)) {
      let username = getUsername();
      let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
      console.error(`Error: Failed to unlike the specified comment (endpoint_url = "${endpoint_url}", comment_id = ${comm_id}, username = ${username}, session_id defined: ${session_id_defined}). `);
    }
  };
  let undislikeComment = (comm_id) => {
    let xhr = new XMLHttpRequest();
    let endpoint_url = `/comment/undislike?comment_id=${comm_id}`;
    xhr.open("POST", buildFullURL(endpoint_url), false);
    xhr.send(getUsernameSessionIdForm());
    if (!isOkResponseCode(xhr.status)) {
      let username = getUsername();
      let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
      console.error(`Error: Failed to undislike the specified comment (endpoint_url = "${endpoint_url}", comment_id = ${comm_id}, username = ${username}, session_id defined: ${session_id_defined}). `);
    }
  };
  let onClickLike = () => {
    console.log(`Clicked the like button for the comment with the comment_id: ${comment_id}`);
    if (!liked) {
      //Like the comment: 
      likeComment(comment_id);
    } else {
      //Remove the like for the comment: 
      unlikeComment(comment_id);
    }

    forceRerenderAndRefetch();
  };
  let onClickDislike = () => {
    console.log(`Clicked the dislike button for the comment with the comment_id: ${comment_id}`);
    if (!disliked) {
      //Dislike the comment: 
      dislikeComment(comment_id);
    } else {
      //Remove the dislike for the comment: 
      undislikeComment(comment_id);
    }

    forceRerenderAndRefetch();
  };

  return (
    <>
      <LikeDislikeButtons is_logged_in={is_logged_in} num_likes={num_likes} num_dislikes={num_dislikes} liked={liked} disliked={disliked} onClickLike={onClickLike} onClickDislike={onClickDislike} />
    </>
  );
}

