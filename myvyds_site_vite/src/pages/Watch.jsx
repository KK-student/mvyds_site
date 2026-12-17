import { useState, StrictMode, useEffect } from "react";
import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Watch />
  </StrictMode>,
)

import { parseJSONTextWithBigInt, buildFullURL, getUrlParameters, redirectTo404Page, isOkResponseCode } from '../misc_functions.js';

import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Searchbar from '../components/Searchbar.jsx';
import AISlowDownLink from '../components/AISlowDownLink.jsx';
import VideoPlayer from '../components/video/VideoPlayer.jsx';
import CommentContainer from '../components/comments/CommentContainer.jsx';
import VideoReplyButton from '../components/reply_buttons/VideoReplyButton.jsx';

function get_all_comments_from_pages(comment_pages) {
  let setCommentIDsRecursive = (comment_page) => {
    for (let comment_id of Object.keys(comment_page)) {
      comment_page[comment_id].comment_id = comment_id;
      setCommentIDsRecursive(comment_page[comment_id].replies);
    }
  };
  let result = {};
  for (let page of comment_pages) {
    setCommentIDsRecursive(page);
    for (let comment_id of Object.keys(page)) {
      result[comment_id] = page[comment_id];
      // result[comment_id].comment_id = comment_id;
    }
  }

  return result;
}

function exists_more_comments(comment_pages, video_id) {
  let result = true;
  let xhr = new XMLHttpRequest();
  let comment_page_url = buildFullURL("/video/get_comments_page?v=" + video_id + "&page_index=" + comment_pages.length);
  xhr.open("GET", comment_page_url, false);
  xhr.onload = () => {
    if (!isOkResponseCode(xhr.status)) {
      result = false;
    }
  };
  xhr.onerror = () => {
    result = false;
  };
  xhr.send();
  return result;
}

export default function Watch() {
  let urlParams = getUrlParameters();
  if (!urlParams.has("v")) {
    redirectTo404Page();
  }
  let id = urlParams.get("v");
  if (!videoIsViewable(id)) {
    redirectTo404Page();
  }

  //Fetch comments:
  let [videoCommentPages, setVideoCommentPages] = useState([]);
  let [wantedNumCommPages, setWantedNumCommPages] = useState(1);
  setTimeout(() => {
    if (videoCommentPages.length >= wantedNumCommPages) {
      return;
    } 
    let videoCommentPagesClone = structuredClone(videoCommentPages);
    let more_available = true;
    let req_error_func = (i) => {
        more_available = false;
        setWantedNumCommPages(i);
    };
    for (let i = videoCommentPagesClone.length; more_available && videoCommentPagesClone.length < wantedNumCommPages; i++) {
      let comment_page_url = buildFullURL("/video/get_comments_page?v=" + id + "&page_index=" + i);
      let xhr = new XMLHttpRequest();
      xhr.open("GET", comment_page_url, false);
      xhr.onload = () => {
        if (!isOkResponseCode(xhr.status)) {
          req_error_func(i);
          return;
        }
        let comment_page = parseJSONTextWithBigInt(xhr.responseText);
        videoCommentPagesClone.push(comment_page);
      };
      xhr.onerror = () => {
        req_error_func(i);
      };
      xhr.send();
    }
    let clone_clone = structuredClone(videoCommentPagesClone);
    setVideoCommentPages(clone_clone);
  });

  let has_more_comments = exists_more_comments(videoCommentPages, id);

  //Force rerender function: 
  let forceRerender = () => {
    setVideoCommentPages([]);
  };

  //Build the component: 
  return (
    <>
      <Header />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <Searchbar onSubmitFunction={(e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        let query = data.input;
        window.location.href = "/search.html?query=" + encodeURIComponent(query);
      }}/>
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <VideoPlayer id={id} />
      <AISlowDownLink />
      <VideoReplyButton video_id={id} updateParentStateFunc={forceRerender} />
      <AISlowDownLink />
      <AISlowDownLink />
      <CommentContainer comments={get_all_comments_from_pages(videoCommentPages)} updateParentFunc={forceRerender} />
      { has_more_comments ? <button type="button" className="get-more-comments-button" onClick={(e) => {
        e.preventDefault();
        setWantedNumCommPages(wantedNumCommPages + 1);
      }} >More comments</button> : null }
      <Footer />
    </>
  );
}

function ExternalScript({ scriptFile }) {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = scriptFile;
    document.body.appendChild(script);

    // Remove the script when the component unmounts
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return <div id="widget-container" />;
}

function videoExists(video_id) {
  if (video_id == null) {
    return false;
  }
  let xhr = new XMLHttpRequest();
  xhr.open("GET", buildFullURL(`/video/basic_info?v=${video_id}`), false);
  xhr.send();
  return isOkResponseCode(xhr.status);
}

function videoIsViewable(video_id) {
  if (video_id == null) {
    return false;
  }
  let xhr = new XMLHttpRequest();
  xhr.open("GET", buildFullURL(`/video/is_viewable?v=${video_id}`), false);
  xhr.send();
  if (!isOkResponseCode(xhr.status)) {
    return false;
  }
  return xhr.responseText.charCodeAt(0) == 1;
}
