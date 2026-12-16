import ReplyButton from './ReplyButton.jsx';

import { isLoggedInMyvyds, getUsernameSessionIdForm, isOkResponseCode, getUsername, getSessionId, buildFullURL } from '../../misc_functions.js';

export default function VideoReplyButton({ video_id, updateParentStateFunc }) {
  const textbox_tag_name = "reply-text";
  const form_element_id = `video-${video_id}-reply-form`;
  return (
    <>
      <form className="reply-form video-reply-form" id={form_element_id} onSubmit={(e) => {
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
          console.error(`Error: Failed to add a reply to the specified video (endpoint_url = "${endpoint_url}", video_id = ${video_id}, username = ${username}, session_id defined: ${session_id_defined}), comment_text: "${comment_text}". `);
          return;
        }

        //Update state of parent component: 
        if (updateParentStateFunc != undefined) {
          updateParentStateFunc();
        }

        //Reset form: 
        document.getElementById(form_element_id).reset();
      }}>
        <textarea rows="4" name={textbox_tag_name} />
        <ReplyButton class_names="video-reply-button" check_login={true} isLoggedInCheckerFunc={isLoggedInMyvyds} />
      </form>
    </>
  );
}
