import EditButton from '../edit_buttons/EditButton.jsx';
import GenericLoggedInActionButton from '../generic_buttons/GenericLoggedInActionButton.jsx';

export default function TextEditForm({ onSubmit, textbox_tag_name = "edit-text", old_text = "", edit_button_class_names, cancel_button_class_names = edit_button_class_names, form_class_names, form_element_id, clear_form = true, changeStateFunc, onClickCancel = changeStateFunc }) {
  return (
    <>
      <form className={`edit-form text-edit-form ${form_class_names}`} id={form_element_id} onSubmit={(e) => {
        e.preventDefault();
        //Parse form data: 
        const form = e.currentTarget;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        //Do onSubmit action: 
        onSubmit(e, data);
        if (changeStateFunc != undefined) {
          changeStateFunc();
        }

        if (clear_form && form_element_id != undefined) {
          //Reset form: 
          document.getElementById(form_element_id).reset();
        }
      }}>
        <textarea rows="4" name={textbox_tag_name} autofocus required>{old_text}</textarea>
        <FormResetTypeButton text="Reset" cancel_button_class_names={cancel_button_class_names} />
        <FormResetTypeButton onClickCancel={onClickCancel} cancel_button_class_names={cancel_button_class_names} />
        <EditButton class_names={edit_button_class_names} check_login={false} text="Submit" />
      </form>
    </>
  );
}

function FormResetTypeButton({ onClickCancel, text = "Cancel", cancel_button_class_names }) {
  return (
    <>
      <GenericLoggedInActionButton onClickAction={onClickCancel} button_options={{type: "reset"}} class_names={`form-button ${cancel_button_class_names}`} text={text} />
    </>
  );
}
