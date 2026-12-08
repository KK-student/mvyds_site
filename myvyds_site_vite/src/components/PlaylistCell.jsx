import { useState } from 'react';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'

import { buildFullURL, parseJSONTextWithBigInt, jsonStringifyWithBigInt, getUsername, isLoggedInMyvyds, getSessionId, getUsernameSessionIdForm, isOkResponseCode } from '../misc_functions.js';

export default function PlaylistCell({ user_id, name, is_public, viewing_own = false }) {
  let user_id_encoded = encodeURIComponent(user_id);
  let playlist_name_encoded = encodeURIComponent(name);
  let [playlist_data, setPlaylistData] = useState(null);
  let data_loaded = playlist_data != null;
  if (!data_loaded) {
    if (is_public) {
      // fetch(buildFullURL(`/user/get_public_playlist?user_id=${user_id_encoded}&playlist_name=${playlist_name_encoded}`))
      //   .then((resp) => resp.text())
      //   .then((text) => {
      //     let json_data = parseJSONTextWithBigInt(text);
      //     setPlaylistData(json_data);
      //   });
      setTimeout(() => {
        setPlaylistData(getPublicPlaylistInfo(user_id, name));
      });
    } else {
      // let xhr = new XMLHttpRequest();
      // xhr.open("POST", buildFullURL(`/user/get_personal_playlist`), true);
      // xhr.onload = () => {
      //   let json_data = parseJSONTextWithBigInt(xhr.responseText);
      //   setPlaylistData(json_data);
      // };
      // let form = getUsernameSessionIdForm();
      // form.append("playlist_name", name);
      // xhr.send(form);
      setTimeout(() => {
        setPlaylistData(getPrivatePlaylistInfo(name));
      });
    }
  }
  console.log(`Playlist info: user_id="${user_id}", name="${name}", is_public=${is_public}, viewing_own=${viewing_own}`);
  console.log("playlist_data: ");
  console.log(playlist_data);

  let is_playlist_public;
  if (data_loaded) {
    is_playlist_public = is_public ? true : playlist_data["public"];
  } else {
    is_playlist_public = false;
  }

  // let thumbnail_img = data_loaded ? <img src={buildFullURL(`/video/thumbnail_image?v=${playlist_data.video_ids[0]}`)} alt={`Icon for the playlist named "${name}"`} /> : <FontAwesomeIcon icon={faFolderOpen} />;
  // let thumbnail_img = <FontAwesomeIcon icon={faFolderOpen} size="2xl" style={{width: "100%"}}/>;
  let thumbnail_img = <img src="/folder-open-solid.svg" style={{width: "100%"}} alt={`Icon for the playlist named "${name}"`} />

  return (
    <>
      <a href={is_public ? 
        `/account/playlist.html?public=true&user_id=${user_id_encoded}&playlist_name=${playlist_name_encoded}` : 
        `/account/playlist.html?public=false&playlist_name=${playlist_name_encoded}`
      } className="cell playlist-cell">
        {thumbnail_img}
        <p className="playlist-cell-title">{name}</p>
        <p className="playlist-cell-vid-count">{data_loaded ? `${playlist_data.video_ids.length} videos` : `Loading...`}</p>
        <div className="playlist-cell-info-icons">
          {viewing_own ? <FontAwesomeIcon icon={is_playlist_public ? faEye : faEyeSlash} /> : null}
        </div>
      </a>
    </>
  );
}

export function getPublicPlaylistInfo(user_id, playlist_name, on_fail) {
  let result;
  let user_id_encoded = encodeURIComponent(user_id);
  let playlist_name_encoded = encodeURIComponent(playlist_name);
  let xhr = new XMLHttpRequest();
  xhr.open("GET", buildFullURL(`/user/get_public_playlist?user_id=${user_id_encoded}&playlist_name=${playlist_name_encoded}`), false);
  xhr.onload = () => {
    if (on_fail != undefined && !isOkResponseCode(xhr.status)) {
      on_fail(xhr.status);
      return;
    }
    result = parseJSONTextWithBigInt(xhr.responseText);
  };
  xhr.send();
  return result;
}

export function getPrivatePlaylistInfo(playlist_name, on_fail) {
  let result;
  let xhr = new XMLHttpRequest();
  xhr.open("POST", buildFullURL(`/user/get_personal_playlist`), false);
  xhr.onload = () => {
    if (on_fail != undefined && !isOkResponseCode(xhr.status)) {
      on_fail(xhr.status);
      return;
    }
    result = parseJSONTextWithBigInt(xhr.responseText);
  };
  let form = getUsernameSessionIdForm();
  form.append("playlist_name", playlist_name);
  xhr.send(form);

  return result;
}

export function getAllUserPlaylists() {
  let result;
  let xhr = new XMLHttpRequest();
  xhr.open("POST", buildFullURL(`/user/get_playlist_names`), false);
  xhr.onload = () => {
    result = parseJSONTextWithBigInt(xhr.responseText);
  };
  let form = getUsernameSessionIdForm();
  xhr.send(form);

  return result;
}

export function getUserPublicPlaylists(user_id) {
  let result;
  let user_id_encoded = encodeURIComponent(user_id);
  let xhr = new XMLHttpRequest();
  xhr.open("POST", buildFullURL(`/user/get_public_playlist_names?user_id=${user_id_encoded}`), false);
  xhr.onload = () => {
    result = parseJSONTextWithBigInt(xhr.responseText);
  };
  let form = getUsernameSessionIdForm();
  xhr.send(form);

  return result;
}

export function removeVideoIDsFromPlaylist(video_ids, playlist_name) {
  let xhr = new XMLHttpRequest();
  let options = {
    name: playlist_name,
    video_ids: video_ids
  };
  xhr.open("POST", buildFullURL(`/user/remove_from_playlist`), false);
  let form = getUsernameSessionIdForm();
  form.append("options", jsonStringifyWithBigInt(options));
  xhr.send(form);
  return xhr.status >= 200 && xhr.status < 300;
}
