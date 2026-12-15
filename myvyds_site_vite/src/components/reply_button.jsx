// import { useState } from 'react';
//
import { LOGIN_URL } from '../global_constants.js';

import { redirectToPage, isLoggedInMyvyds, getUsernameSessionIdForm, isOkResponseCode, getUsername, getSessionId, buildFullURL } from '../misc_functions.js';

export function ReplyButton({ onClickReply, button_options, class_names, check_login = false, isLoggedInCheckerFunc, login_url = LOGIN_URL }) {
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

export function VideoReplyButton({ video_id }) {
  const textbox_tag_name = "reply-text";
  return (
    <>
      <form className="video-reply-form" id={`video-${video_id}-reply-form`} onSubmit={(e) => {
        e.preventDefault();
        //Parse form data: 
        console.log("Reply button clicked!");
        const form = e.currentTarget;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        console.log("Reply form data: ");
        console.log(data);

        //Send request to server: 
        let comment_text = data[textbox_tag_name];
        let xhr = new XMLHttpRequest();
        let endpoint_url = `/comment/add?v=${video_id}`;
        xhr.open("POST", buildFullURL(endpoint_url), false);
        let comment_form = getUsernameSessionIdForm();
        comment_form.append("text", comment_text);
        xhr.send(comment_form);

        //Check for errors: 
        if (!isOkResponseCode(xhr.status)) {
          let username = getUsername();
          let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
          console.error(`Error: Failed to undislike the specified comment (endpoint_url = "${endpoint_url}", video_id = ${video_id}, username = ${username}, session_id defined: ${session_id_defined}), comment_text: "${comment_text}". `);
        }
      }}>
        <textarea rows="4" name={textbox_tag_name} />
        <ReplyButton button_options={{type: "submit"}} class_names="video-reply-button" check_login={true} isLoggedInCheckerFunc={isLoggedInMyvyds} />
      </form>
    </>
  );
}
