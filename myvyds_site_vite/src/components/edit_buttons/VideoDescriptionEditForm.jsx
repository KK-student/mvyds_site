import TextEditForm from '../generic_forms/TextEditForm.jsx';

import { buildFullURL, getUsernameSessionIdForm, isOkResponseCode, getSessionId, getUsername } from '../../misc_functions.js';

export default function VideoDescriptionEditForm({ video_id, old_text = "", changeStateFunc }) {
  let form_element_id = `video-${video_id}-description-edit-form`;
  let textbox_tag_name = "new_description";
  return (
    <>
      <TextEditForm onSubmit={(e, data) => {
        let new_description = data[textbox_tag_name];
        //Send request to server: 
        let endpoint_url = `/video/edit_description?v=${video_id}`;
        let xhr = new XMLHttpRequest();
        xhr.open("POST", buildFullURL(endpoint_url), false);
        let form = getUsernameSessionIdForm();
        form.append("new_description", new_description);
        xhr.send(form);

        //Check for errors: 
        if (!isOkResponseCode(xhr.status)) {
          let username = getUsername();
          let session_id_defined = !(getSessionId() == undefined || getSessionId() === "");
          console.error(`Error: Failed to edit the specified video's description (endpoint_url = "${endpoint_url}", video_id = ${video_id}, username = ${username}, session_id defined: ${session_id_defined}), new_description: "${new_description}". `);
        }
      }} form_element_id={form_element_id} changeStateFunc={changeStateFunc} old_text={old_text} textbox_tag_name={textbox_tag_name} />
    </>
  );
}
