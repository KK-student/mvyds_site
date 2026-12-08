import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';

import AccountPageHeader from '../components/AccountPageHeader.jsx';
import PlaylistCell from '../components/PlaylistCell.jsx';
import AISlowDownLink from '../components/AISlowDownLink.jsx';
import Footer from '../components/Footer.jsx';
import GridVideosContainer from '../components/GridVideosContainer.jsx';

import { getPublicPlaylistInfo, getPrivatePlaylistInfo, removeVideoIDsFromPlaylist } from '../components/PlaylistCell.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <AccountPlaylist />
  </StrictMode>,
)

import { buildFullURL, getUrlParameters, isEmptyObject, parseJSONTextWithBigInt, getUsername, isLoggedInMyvyds, getSessionId, getUsernameSessionIdForm, parseBoolString, isOkResponseCode, redirectTo404Page } from '../misc_functions.js';

function AccountPlaylist() {
  let urlParameters = getUrlParameters();
  // let is_playlist_public = urlParameters.has("public") ? parseBoolString(urlParameters.get("public")) : undefined;
  let is_playlist_public;
  if (urlParameters.has("public")) {
    is_playlist_public = parseBoolString(urlParameters.get("public"));
  } else {
    redirectTo404Page();
  }
  let user_id;
  if (urlParameters.has("user_id")) {
    user_id = urlParameters.get("user_id");
  } else {
    if (!is_playlist_public) {
      user_id = getUsername();
    } else {
      user_id = "USER NOT FOUND";
      redirectTo404Page();
    }
  }
  // let playlist_name = urlParameters.has("playlist_name") ? urlParameters.get("playlist_name") : "PLAYLIST NOT FOUND";
  let playlist_name;
  if (urlParameters.has("playlist_name")) {
    playlist_name = urlParameters.get("playlist_name");
  } else {
    playlist_name = "PLAYLIST NOT FOUND";
    redirectTo404Page();
  }

  let user_id_encoded = encodeURIComponent(user_id);
  let [page_data, setPageData] = useState(null);
  let is_data_set = page_data != null;
  if (!is_data_set) {
    setTimeout(() => {
      let result = {};
      //Get user data: 
      let xhr = new XMLHttpRequest();
      xhr.open("GET", buildFullURL(`/user/get_public_info?user_id=${user_id_encoded}`), false);
      xhr.onload = () => {
        if (!isOkResponseCode(xhr.status)) {
          redirectTo404Page();
        }
        result.user_data = parseJSONTextWithBigInt(xhr.responseText);
      };
      xhr.send();
      //Get playlist data:
      let on_fail = () => {
        redirectTo404Page();
      }
      if (is_playlist_public) {
        result.playlist_data = getPublicPlaylistInfo(user_id, playlist_name, on_fail);
      } else {
        result.playlist_data = getPrivatePlaylistInfo(playlist_name, on_fail);
      } 
      //Set state: 
      setPageData(result);
    });
  }
  let user_data = is_data_set ? page_data.user_data : {};
  let playlist_data = is_data_set ? page_data.playlist_data : null;
  let extra_menu_items;
  if (isLoggedInMyvyds() && is_data_set) {
    extra_menu_items = [{
      text: "Remove from playlist",
      onClick: (e, id) => {
        e.preventDefault();
        removeVideoIDsFromPlaylist([id], playlist_name);
      },
      afterClick: (_id) => {
        setPageData(null);
      }
    }];
  }

  return (
    <>
      <AccountPageHeader user_id={user_id} user_data={user_data} />
      <h2 id="playlist-title">{playlist_name}</h2>
      <GridVideosContainer video_ids={is_data_set ? playlist_data.video_ids : []} extra_menu_items={extra_menu_items} />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <Footer />
    </>
  );
}
