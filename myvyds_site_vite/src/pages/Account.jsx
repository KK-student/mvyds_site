import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <Account />
  </StrictMode>,
)

import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Searchbar from '../components/Searchbar.jsx';
import AISlowDownLink from '../components/AISlowDownLink.jsx';
import VideoCell from '../components/video/VideoCell.jsx';
import User from '../components/User.jsx';
import { CommentById } from '../components/comments/Comment.jsx';
import AccountPageHeader from '../components/AccountPageHeader.jsx';

import { buildFullURL, getUrlParameters, isEmptyObject, parseJSONTextWithBigInt, redirectTo404Page, isOkResponseCode } from '../misc_functions.js';

function Account() {
  let urlParams = getUrlParameters();
  let user_id;
  if (urlParams.has("user_id")) {
    user_id = urlParams.get("user_id");
  } else {
    user_id = "USER NOT FOUND";
    redirectTo404Page();
  }

  let user_id_encoded = encodeURIComponent(user_id);
  let [user_data, setUserData] = useState({});
  let is_user_data_set = !isEmptyObject(user_data);
  if (!is_user_data_set) {
    let api_endpoint = `/user/get_public_info?user_id=${user_id_encoded}`;
    let xhr = new XMLHttpRequest();
    xhr.open("GET", buildFullURL(api_endpoint), true);
    xhr.onload = () => {
      if (!isOkResponseCode(xhr.status)) {
        redirectTo404Page();
      }
      setUserData(parseJSONTextWithBigInt(xhr.responseText));
    };
    xhr.send();
  }

  return (
    <>
      <AccountPageHeader user_id={user_id} user_data={user_data} />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <Footer />
    </>
  );
}
