import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';

import AccountPageHeader from '../components/AccountPageHeader.jsx';
import PlaylistCell from '../components/PlaylistCell.jsx';
import AISlowDownLink from '../components/AISlowDownLink.jsx';
import Footer from '../components/Footer.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <AccountPlaylist />
  </StrictMode>,
)

import { buildFullURL, getUrlParameters, isEmptyObject, parseJSONTextWithBigInt, getUsername, isLoggedInMyvyds, getSessionId, getUsernameSessionIdForm } from '../misc_functions.js';

function AccountPlaylist() {
  let urlParameters = getUrlParameters();
  let user_id;
  if (urlParameters.has("user_id")) {
    user_id = urlParameters.get("user_id");
  } else {
    user_id = "USER NOT FOUND";
    //TODO: Redirect to 404 page. 
  }
  let cookie_username = getUsername();
  let viewing_own = isLoggedInMyvyds() && user_id === cookie_username;

  let user_id_encoded = encodeURIComponent(user_id);
  let [user_data, setUserData] = useState({});
  let is_user_data_set = !isEmptyObject(user_data);
  if (!is_user_data_set) {
    fetch(buildFullURL(`/user/get_public_info?user_id=${user_id_encoded}`))
      .then((resp) => resp.text())
      .then((text) => setUserData(parseJSONTextWithBigInt(text)));
  }

  let [playlist_data, setPlaylistData] = useState(null);

  return (
    <>
      <AccountPageHeader user_id={user_id} user_data={user_data} />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <Footer />
    </>
  );
}
