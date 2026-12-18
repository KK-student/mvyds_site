import { useState } from "react";
import ShakaPlayer from 'shaka-player-react';
import '../../css/shaka-player-custom.css';
import '../../css/shaka-player-custom-fonts.css';

// import VideoCell from './VideoCell.jsx';
import { VideoLikeDislikeButtons } from '../LikeDislikeButtons.jsx';
import VideoDescriptionEditButton from '../edit_buttons/VideoDescriptionEditButton.jsx';
import VideoDescriptionEditForm from '../edit_buttons/VideoDescriptionEditForm.jsx';

import { parseJSONTextWithBigInt, buildFullURL, isOkResponseCode, isLoggedInMyvyds, getUsername } from '../../misc_functions.js';

export default function VideoPlayer({ id }) {
  //Get video information:
  let [videoBasicInfo, setVideoBasicInfo] = useState(undefined);
  let is_vbi_set = videoBasicInfo != undefined;

  let title;
  let description;
  let author;
  if (!is_vbi_set) {
    //Fetch the video basic info: 
    let endpoint = `/video/basic_info?v=${id}`;
    let xhr = new XMLHttpRequest();
    xhr.open("GET", buildFullURL(endpoint), true);
    xhr.onload = () => {
      if (!isOkResponseCode(xhr.status)) {
        console.error(`Error: Could not get the basic data for the video with the video id of ${id}. Status code: ${xhr.status}. Endpoint: "${endpoint}". `);
        return;
      }
      setVideoBasicInfo(parseJSONTextWithBigInt(xhr.responseText));
    };
    xhr.send();

    //Set loading defaults: 
    let loading_text = "Loading...";
    title = loading_text;
    description = loading_text;
    author = loading_text;
  } else {
    title = videoBasicInfo.name;
    description = videoBasicInfo.description;
    author = videoBasicInfo.author;
  }

  //Get video mpd file url: 
  const video_source = buildFullURL("/video/get_video_file/" + id + "/output.mpd");

  //Show/hide edit description form: 
  let [show_ed_form, setShowEDForm] = useState(false);

  //Determine if the given video belongs to the user: 
  let is_video_own = isLoggedInMyvyds() ? getUsername() === author : false;

  //Build the component: 
  return (
    <>
      <div className="video-player">
        <div className="video-player-header">
          <MyShakaPlayer src={video_source} thumbnail_image={buildFullURL("/video/thumbnail_image?v=" + id)} />
          <p className="video-player-author">{author}</p>
          <p className="video-player-title">{title}</p>
          <div className="small-video-actions-buttons">
            <VideoLikeDislikeButtons video_id={id} />
            {is_video_own && !show_ed_form ? <VideoDescriptionEditButton video_id={id} onClickEditDescription={() => {
              setShowEDForm(true);
            }}/> : null}
          </div>
        </div>
        <p className="video-player-description">{is_video_own && show_ed_form ? <VideoDescriptionEditForm video_id={id} old_text={description} changeStateFunc={() => {
          setShowEDForm(false);
          setVideoBasicInfo(undefined);
        }}/> : description}</p>
      </div>
    </>
  );
}

function MyShakaPlayer({ src, thumbnail_image }) {
  return (
    <>
      <ShakaPlayer src={src} />
    </>
  );
}

