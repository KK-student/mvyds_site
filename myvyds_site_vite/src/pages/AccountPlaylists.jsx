import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <AccountPlaylists />
  </StrictMode>,
)

import AccountPageHeader from '../components/AccountPageHeader.jsx';
import Footer from '../components/Footer.jsx';
import AISlowDownLink from '../components/AISlowDownLink.jsx';
import PlaylistCell from '../components/PlaylistCell.jsx';

import { buildFullURL, getUrlParameters, isEmptyObject, parseJSONTextWithBigInt, getUsername, isLoggedInMyvyds, getUsernameSessionIdForm, isOkResponseCode, redirectTo404Page } from '../misc_functions.js';

function AccountPlaylists() {
  //Get and parse url parameters: 
  let urlParameters = getUrlParameters();
  let user_id;
  if (urlParameters.has("user_id")) {
    user_id = urlParameters.get("user_id");
  } else {
    user_id = "USER NOT FOUND";
    redirectTo404Page();
  }

  //Determine if user is viewing their own playlists: 
  let cookie_username = getUsername();
  let viewing_own = isLoggedInMyvyds() && user_id === cookie_username;

  //Get user's public info: 
  let user_id_encoded = encodeURIComponent(user_id);
  let [user_data, setUserData] = useState({});
  let is_user_data_set = !isEmptyObject(user_data);
  if (!is_user_data_set) {
    //Fetch user's public info: 
    let api_ud_url = buildFullURL(`/user/get_public_info?user_id=${user_id_encoded}`);
    let xhr = new XMLHttpRequest(api_ud_url);
    xhr.open("GET", api_ud_url, true);
    xhr.onload = () => {
      if (!isOkResponseCode(xhr.status)) {
        redirectTo404Page();
      }
      setUserData(parseJSONTextWithBigInt(xhr.responseText));
    };
    xhr.send();
  }

  //Get playlist data: 
  let [playlists_data, setPlaylistsData] = useState(null);
  let is_playlists_data_set = playlists_data != null;
  if (!is_playlists_data_set) {
    let parsePlaylistNames = (user_id, json_data) => {
      //Parse playlist names: 
      let pl_data = [];
      for (let name of json_data["public_playlist_names"]) {
        pl_data.push({
          user_id: user_id,
          name: name,
          public: true
        });
      }
      if (json_data["private_playlist_names"] != undefined) {
        for (let name of json_data["private_playlist_names"]) {
          pl_data.push({
            user_id: user_id,
            name: name,
            public: false
          });
        }
      }
      return pl_data;
    };
    if (viewing_own) {
      //Fetch private playlist data: 
      let api_url = buildFullURL(`/user/get_playlist_names`);
      let xhr = new XMLHttpRequest();
      xhr.open("POST", api_url, true);
      xhr.onload = () => {
        let json_data = parseJSONTextWithBigInt(xhr.responseText);
        setPlaylistsData(parsePlaylistNames(cookie_username, json_data));
      };
      xhr.send(getUsernameSessionIdForm());
    } else {
      //Fetch public playlist data: 
      let api_url = buildFullURL(`/user/get_public_playlist_names?user_id=${user_id}`);
      fetch(api_url).then((resp) => resp.text()).then((text) => {
        let json_data = parseJSONTextWithBigInt(text);
        setPlaylistsData(parsePlaylistNames(user_id, json_data));
      });
    }
  }

  //Build component: 
  return (
    <>
      <AccountPageHeader user_id={user_id} user_data={user_data} />
      <div className="grid-videos-container">
        {
          is_playlists_data_set ? 
            (() => {
              let playlist_react_items = [];
              for (let playlist_data of playlists_data) {
                playlist_react_items.push(<PlaylistCell user_id={user_id} is_public={playlist_data.public} {...playlist_data} viewing_own={viewing_own} key={Math.floor(Math.random() * Number.MAX_SAFE_INTEGER)} />);
              }
              return playlist_react_items;
            })()
            : null
        }
      </div>
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <Footer />
    </>
  );
}
