import { useState } from "react";

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEllipsisVertical } from '@fortawesome/free-solid-svg-icons'

import { parseJSONTextWithBigInt, buildFullURL, isLoggedInMyvyds } from '../misc_functions.js';

export default function VideoCell({id}) {
  let [videoBasicInfo, setVideoBasicInfo] = useState(undefined);
  if (videoBasicInfo == undefined) {
    console.log("Fetching video for video with id: " + id);
    let url = buildFullURL("/video/basic_info?v=" + id);
    // fetch(url).then((resp) => {resp.json()}).then((resp_json) => {console.log("State set."); setVideoBasicInfo(resp_json); console.log(resp_json); console.log("New state: " + resp_json)});
    fetch(url).then((response) => response.text()).then((json_data_text) => {
      setVideoBasicInfo(parseJSONTextWithBigInt(json_data_text));
    });
  }
  let title;
  let description;
  if (videoBasicInfo == undefined) {
    let loading_text = "Loading";
    title = loading_text;
    description = loading_text;
  } else {
    title = videoBasicInfo.name;
    description = videoBasicInfo.description;
  }

  let [show_menu, setShowMenu] = useState(false);
  let is_logged_in = isLoggedInMyvyds();

  let MenuItem = ({ text, onClick }) => {
    return (
      <>
        <button type="submit" className="video_cell_menu_item" onClick={(e) => {
          e.preventDefault();
          onClick(e);
        }}>{text}</button>
      </>
    );
  };
  let logged_in_menu_items = is_logged_in ? [
    <MenuItem text="Add to playlist" onClick={(e) => {
      console.log("Adding a video to a playlist. ");
    }} />,
    <MenuItem text="Remove from playlist" onClick={(e) => {
      console.log("Removing a video from a playlist. ");
    }} />
  ] : [];

  return (
    <>
      <a href={"/watch.html?v=" + id} className="cell video_cell">
        <div className="thumbnail_container">
          <button type="submit" onClick={(e) => {
            e.preventDefault();
            setShowMenu(!show_menu);
          }}><FontAwesomeIcon icon={faEllipsisVertical} /></button>
          {show_menu ? 
            <div className="video_cell_menu_items">
              {...logged_in_menu_items}
            </div>
            : null}
          <img src={buildFullURL("/video/thumbnail_image?v=" + id)} alt={"Thumbnail image for the video titled \"" + title + "\""} />
        </div>
        <p className="video_cell_title">{title}</p>
        <p className="video_cell_description">{description}</p>
      </a>
    </>
  );
}
