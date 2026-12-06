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
  let DialogMenuItem = ({ id, className, text, child }) => {
    return (
      <>
        <div>
          <button popovertarget={id}>{text}</button>
          <div className={className} id={id} popover="true">
            {child}
          </div>
        </div>
      </>
    );
  }; 
  let logged_in_menu_items = is_logged_in ? [
    <DialogMenuItem text="Add to playlist" id={`v${id}-popover`} className="sample_dialog" child={
      <>
        <form id={`v${id}-popover-form`} onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const formData = new FormData(form);
          const data = Object.fromEntries(formData.entries());
          console.log(data);
          let popover = document.querySelector(`#v${id}-popover`);
          popover.hidePopover();
        }}>
          <label htmlFor="playlist_names">Choose a playlist: </label>
          <select id="playlist_names" name="playlist_names">
            <option value="sample_option">Sample option</option>
            <option value="sample_option_2">Sample option #2</option>
          </select>
          <button type="submit">Submit</button>
          <button type="cancel" onClick={(e) => {
            e.preventDefault();
            let popover = document.querySelector(`#v${id}-popover`);
            popover.hidePopover();
          }}>Cancel</button>
        </form>
      </>
    } />,
    <MenuItem text="Remove from playlist" onClick={(e) => {
      console.log("Removing a video from a playlist. ");
    }} />
  ] : [];

  return (
    <>
      <div className="cell video_cell">
        <button type="submit" onClick={(e) => {
          e.preventDefault();
          setShowMenu(!show_menu);
        }}><FontAwesomeIcon icon={faEllipsisVertical} /></button>
        {show_menu ? 
          <div className="video_cell_menu_items">
            {...logged_in_menu_items}
          </div>
          : null}
        <a href={"/watch.html?v=" + id}>
          <img src={buildFullURL("/video/thumbnail_image?v=" + id)} alt={"Thumbnail image for the video titled \"" + title + "\""} />
          <p className="video_cell_title">{title}</p>
          <p className="video_cell_description">{description}</p>
        </a>
      </div>
    </>
  );
}
