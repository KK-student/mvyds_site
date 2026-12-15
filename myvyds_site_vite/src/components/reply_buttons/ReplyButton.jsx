import { LOGIN_URL } from '../../global_constants.js';

import { redirectToPage } from '../../misc_functions.js';

export default function ReplyButton({ onClickReply, button_options = {type: "submit"}, class_names, check_login = false, isLoggedInCheckerFunc, login_url = LOGIN_URL }) {
  return (
    <>
      <button className={`reply-button ${class_names}`} {...button_options} onClick={(e) => {
        if (check_login && !isLoggedInCheckerFunc()) {
          e.preventDefault();
          redirectToPage(login_url);
          return;
        }
        if (onClickReply != undefined) {
          e.preventDefault();
          onClickReply(e);
        }
      }}>Reply</button>
    </>
  );
}


