import GenericLoggedInActionButton from '../generic_buttons/GenericLoggedInActionButton.jsx';

import { isLoggedInMyvyds, buildFullURL, getUsernameSessionIdForm, isOkResponseCode, getUsername, getSessionId } from '../../misc_functions.js';

import { LOGIN_URL } from '../../global_constants.js';

export default function CommentDeleteButton({ comment_id, changeStateFunc }) {
  return (
    <>
      <GenericLoggedInActionButton onClickAction={() => {
        console.log("Clicked the delete button on a comment!");
        //Send request to server to delete the comment: 
        let xhr = new XMLHttpRequest();
        let endpoint_url = `/comment/remove?comment_id=${comment_id}`;
        xhr.open("POST", buildFullURL(endpoint_url), false);
        xhr.send(getUsernameSessionIdForm());
        //Check for errors: 
        if (!isOkResponseCode(xhr.status)) {
          let username = getUsername();
          let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
          console.error(`Error: Failed to delete the specified comment (endpoint_url = "${endpoint_url}", comment_id = ${comment_id}, username = ${username}, session_id defined: ${session_id_defined}), edit_text: "${edit_text}". `);
          return;
        }
        //Change the state of the parent React component. 
        if (changeStateFunc != undefined) {
          changeStateFunc();
        }
      }} class_names="" check_login={true} isLoggedInCheckerFunc={isLoggedInMyvyds} login_url={LOGIN_URL} text="Delete" />
    </>
  );
}
