import { useState } from "react";

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEllipsisVertical } from '@fortawesome/free-solid-svg-icons'

import { getAllUserPlaylists, getUserPublicPlaylists } from '../PlaylistCell.jsx';

import { parseJSONTextWithBigInt, jsonStringifyWithBigInt, buildFullURL, isLoggedInMyvyds, randomUInt, getUsernameSessionIdForm } from '../../misc_functions.js';

export default function VideoCell({id, extra_menu_items = []}) {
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
  let DialogMenuItem = ({ id, text, child }) => {
    return (
      <>
        <div>
          <button popovertarget={id}>{text}</button>
          <div id={id} popover="true">
            {child}
          </div>
        </div>
      </>
    );
  }; 
  let SelectPlaylistMenuItem = ({ video_id, text, processData, logged_in = false, user_id_spec }) => {
    let element_id = `v${video_id}-popover`;
    let element_id_form = `${element_id}-form`;
    //Get the user's list of playlists: 
    let playlist_names = [];
    if (logged_in) {
      let all_names = getAllUserPlaylists();
      playlist_names = all_names.public_playlist_names;
      for (let playlist_name of all_names.private_playlist_names) {
        playlist_names.push(playlist_name);
      }
    } else {
      playlist_names = getUserPublicPlaylists(user_id_spec).public_playlist_names;
    }
    //Construct the playlist name cells: 
    let playlist_name_cells = [];
    for (let playlist_name of playlist_names) {
      playlist_name_cells.push(<option key={randomUInt()} value={playlist_name}>{playlist_name}</option>);
    }
    //Construct the React element: 
    return (
      <>
        <DialogMenuItem text={text} id={element_id} child={
          <>
            <form id={element_id_form} onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const formData = new FormData(form);
              const data = Object.fromEntries(formData.entries());
              console.log(data);
              let popover = document.querySelector(`#${element_id}`);
              processData(data, popover, element_id, element_id_form);
              popover.hidePopover();
            }}>
              <label htmlFor="playlist_name">Choose a playlist: </label>
              <select id="playlist_name" name="playlist_name">
                {...playlist_name_cells}
              </select>
              <button type="submit">Submit</button>
              <button type="cancel" onClick={(e) => {
                e.preventDefault();
                let popover = document.querySelector(`#${element_id}`);
                popover.hidePopover();
              }}>Cancel</button>
            </form>
          </>
        } />
      </>
    );
  };
  let logged_in_menu_items = is_logged_in ? [
    <SelectPlaylistMenuItem text="Add to playlist" video_id={id} logged_in={is_logged_in} processData={(data, popover, element_id, element_id_form) => {
      if (!addVideoIDsToPlaylist([id], data.playlist_name)) {
        console.error(`Failed to add the video id to the playlist with the name "${data.playlist_name}": ${id}`);
      };
    }} />
    // <MenuItem text="Remove from playlist" onClick={(e) => {
    //   console.log("Removing a video from a playlist. ");
    // }} />
  ] : [];
  let extra_menu_items_react = [];
  for (let item of extra_menu_items) {
    extra_menu_items_react.push(<MenuItem key={randomUInt()} text={item.text} onClick={(e) => {
      item.onClick(e, id);
      if (item.afterClick != undefined) {
        item.afterClick(id);
      }
    }} />);
  }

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
            {...extra_menu_items_react}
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

export function addVideoIDsToPlaylist(video_ids, playlist_name) {
  let xhr = new XMLHttpRequest();
  let options = {
    name: playlist_name,
    video_ids: video_ids
  };
  xhr.open("POST", buildFullURL(`/user/add_to_playlist`), false);
  let form = getUsernameSessionIdForm();
  form.append("options", jsonStringifyWithBigInt(options));
  xhr.send(form);
  return xhr.status >= 200 && xhr.status < 300;
}
