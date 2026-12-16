import EditButton from './EditButton.jsx';

import { buildFullURL, getUsernameSessionIdForm, isOkResponseCode, getUsername, getSessionId } from '../../misc_functions.js';

/**
 * Represents a form with a textbox and an EditButton that shows the text "Submit" and edits the specified comment (`comment_id`) it is clicked. 
 * @param {object} comment_id - The comment id of the comment to edit. The type of this parameter must be either an unsigned 64bit number or a string representing an unsigned 64bit number. 
 * @param {function} changeStateFunc - A function that changes the state of the React parent component after the request to the server in order to edit the comment is made. Could be used to, for example, hide the form and show the comment after the user clicks the "Submit" button. The function must not take any parameters. 
 * @param {string} old_text - The comment's old text. Default: "". 
 */
export default function CommentEditForm({ comment_id, changeStateFunc, old_text = "" }) {
  const textbox_tag_name = "edit-text";
  const form_element_id = `comment-${comment_id}-edit-form`;
  return (
    <>
      <form className="edit-form comment-edit-form" id={form_element_id} onSubmit={(e) => {
        e.preventDefault();
        //Parse form data: 
        console.log("Edit button clicked!");
        const form = e.currentTarget;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        console.log("Edit form data: ");
        console.log(data);

        //Send request to server: 
        let edit_text = data[textbox_tag_name];
        let xhr = new XMLHttpRequest();
        let endpoint_url = `/comment/edit?comment_id=${comment_id}`;
        xhr.open("POST", buildFullURL(endpoint_url), false);
        let edit_form = getUsernameSessionIdForm();
        edit_form.append("new_text", edit_text);
        xhr.send(edit_form);

        //Check for errors: 
        if (!isOkResponseCode(xhr.status)) {
          let username = getUsername();
          let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
          console.error(`Error: Failed to edit the specified comment (endpoint_url = "${endpoint_url}", comment_id = ${comment_id}, username = ${username}, session_id defined: ${session_id_defined}), edit_text: "${edit_text}". `);
          return;
        }

        //Change the state of the parent React component. 
        if (changeStateFunc != undefined) {
          changeStateFunc();
        }

        //Reset form: 
        document.getElementById(form_element_id).reset();
      }}>
        <textarea rows="4" name={textbox_tag_name} autofocus required>{old_text}</textarea>
        <EditButton class_names="comment-edit-form-button" check_login={false} text="Submit" />
      </form>
    </>
  );
}
