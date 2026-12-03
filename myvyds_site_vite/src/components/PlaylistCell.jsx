import { useState } from 'react';

import { buildFullURL, parseJSONTextWithBigInt, getUsername, isLoggedInMyvyds, getSessionId, getUsernameSessionIdForm } from '../misc_functions.js';

export default function PlaylistCell({ user_id, name, is_public }) {
  let user_id_encoded = encodeURIComponent(user_id);
  let playlist_name_encoded = encodeURIComponent(name);
  let [playlist_data, setPlaylistData] = useState(null);
  let data_loaded = playlist_data != null;
  if (!data_loaded) {
    if (is_public) {
      fetch(buildFullURL(`/user/get_public_playlist?user_id=${user_id_encoded}&playlist_name=${playlist_name_encoded}`))
        .then((resp) => resp.text())
        .then((text) => {
          let json_data = parseJSONTextWithBigInt(text);
          setPlaylistData(json_data);
        });
    } else {
      let xhr = new XMLHttpRequest();
      xhr.open("POST", buildFullURL(`/user/get_personal_playlist`), true);
      xhr.onload = () => {
        let json_data = parseJSONTextWithBigInt(xhr.responseText);
        setPlaylistData(json_data);
      };
      let form = getUsernameSessionIdForm();
      form.append("playlist_name", name);
      xhr.send(form);
    }
  }

  return (
    <>
      <a href={is_public ? 
        `/playlist.html?public=true&user_id=${user_id_encoded}&playlist_name=${playlist_name_encoded}` : 
        `/playlist.html?public=false&playlist_name=${playlist_name_encoded}`
      } className="cell playlist-cell">
        <img src='/public/favicon.svg' alt={`Icon for the playlist named "${name}"`} />
        <p className="playlist-cell-title">{name}</p>
        <p className="playlist-cell-vid-count">{data_loaded ? `${playlist_data.video_ids.length} videos` : `Loading...`}</p>
      </a>
    </>
  );
}
