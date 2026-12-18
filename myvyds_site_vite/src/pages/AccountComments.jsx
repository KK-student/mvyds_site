import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <Account />
  </StrictMode>,
)

import Footer from '../components/Footer.jsx';
import AISlowDownLink from '../components/AISlowDownLink.jsx';
import AccountPageHeader from '../components/AccountPageHeader.jsx';
import { CommentContainerByIDs } from '../components/comments/CommentContainer.jsx';

import { buildFullURL, getUrlParameters, isEmptyObject, parseJSONTextWithBigInt, redirectTo404Page } from '../misc_functions.js';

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
    //TODO: Redirect to 404 page if user doesn't exist: 
    fetch(buildFullURL(`/user/get_public_info?user_id=${user_id_encoded}`))
      .then((resp) => resp.text())
      .then((text) => setUserData(parseJSONTextWithBigInt(text)));
  }

  console.log("User comments: ");
  console.log(user_data.comments);

  return (
    <>
      <AccountPageHeader user_id={user_id} user_data={user_data} />
      <CommentContainerByIDs comment_ids={is_user_data_set ? user_data.comments : []} show_video={true} updateParentFunc={() => {
        setUserData({});
      }} />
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
