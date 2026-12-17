import GenericLoggedInActionButton from '../generic_buttons/GenericLoggedInActionButton.jsx';

import { LOGIN_URL } from '../../global_constants.js';

import { isLoggedInMyvyds } from '../../misc_functions.js';

export default function EditButton({ onClickEdit, button_options = {type: "submit"}, class_names, check_login = false, isLoggedInCheckerFunc = isLoggedInMyvyds, login_url = LOGIN_URL, text = "Edit" }) {
  return (
    <>
      <GenericLoggedInActionButton onClickAction={onClickEdit} button_options={button_options} class_names={`edit-button ${class_names}`} check_login={check_login} isLoggedInCheckerFunc={isLoggedInCheckerFunc} login_url={login_url} text={text} />
    </>
  );
}
