import ReplyButton from './ReplyButton.jsx';

import { buildFullURL, getUsernameSessionIdForm, isOkResponseCode, getUsername, getSessionId } from '../../misc_functions.js';

/**
 * Represents a form with a textbox and a ReplyButton that shows the text "Submit" and makes the reply whenever it is clicked. 
 * @param {object} comment_id - The comment id of the comment to which to reply to. The type of this parameter must be either an unsigned 64bit number or a string representing an unsigned 64bit number. 
 * @param {function} changeStateFunc - A function that changes the state of the React parent component after the request to the server in order to create the reply is made. Could be used to, for example, hide the form after the user clicks the "Submit" button. The function must not take any parameters. 
 */
export default function CommentReplyForm({ comment_id, changeStateFunc }) {
  const textbox_tag_name = "reply-text";
  const form_element_id = `comment-${comment_id}-reply-form`;
  return (
    <>
      <form className="reply-form comment-reply-form" id={form_element_id} onSubmit={(e) => {
        e.preventDefault();
        //Parse form data: 
        console.log("Reply button clicked!");
        const form = e.currentTarget;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        console.log("Reply form data: ");
        console.log(data);

        //Send request to server: 
        let reply_text = data[textbox_tag_name];
        let xhr = new XMLHttpRequest();
        let endpoint_url = `/comment/add_reply?comment_id=${comment_id}`;
        xhr.open("POST", buildFullURL(endpoint_url), false);
        let reply_form = getUsernameSessionIdForm();
        reply_form.append("text", reply_text);
        xhr.send(reply_form);

        //Check for errors: 
        if (!isOkResponseCode(xhr.status)) {
          let username = getUsername();
          let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
          console.error(`Error: Failed to add a reply to the specified comment (endpoint_url = "${endpoint_url}", comment_id = ${comment_id}, username = ${username}, session_id defined: ${session_id_defined}), reply_text: "${reply_text}". `);
          return;
        }

        //Change the state of the parent React component. 
        if (changeStateFunc != undefined) {
          changeStateFunc();
        }

        //Reset form: 
        document.getElementById(form_element_id).reset();
      }}>
        <textarea rows="4" name={textbox_tag_name} />
        <ReplyButton class_names="comment-reply-form-button" check_login={false} text="Submit" />
      </form>
    </>
  );
}
