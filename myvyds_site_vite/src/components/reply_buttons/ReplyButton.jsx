import { LOGIN_URL } from '../../global_constants.js';

import GenericLoggedInActionButton from '../generic_buttons/GenericLoggedInActionButton.jsx';

/**
 * Represents a reply button. If `check_login` == true and the user is not logged in, then they will be redirected to the given login page (`login_url`). 
 *
 * @param {function} onClickAction - A function to execute when the user presses the reply button. The function is given the event as it's only parameter. 
 * @param {object} button_options - Options to pass to the underlying HTML <button> tag. Default: `{type: "submit"}`. 
 * @param {string} class_names - Extra CSS class names to give to the underlying HTML <button> tag. 
 * @param {bool} check_login - Whether or not if the site's JS should check whether or not if the user is currently logged. If this is set to true and the user is not currently logged in, they would be redirected to the given login page (`login_url`). 
 * @param {function} isLoggedInCheckerFunc - A function that checks whether or not if the user is currently logged in. Must not take any parameters. Must return true if they are currently logged in or false otherwise. 
 * @param {string} login_url - The url to which to redirect the user to in order to login. Default: "/login.html". 
 * @param {string} text - The text that the reply button should show. Default: "Reply". 
 */
export default function ReplyButton({ onClickAction, button_options = {type: "submit"}, class_names, check_login = false, isLoggedInCheckerFunc, login_url = LOGIN_URL, text = "Reply" }) {
  return (
    <>
      <GenericLoggedInActionButton onClickAction={onClickAction} button_options={button_options} class_names={class_names} check_login={check_login} isLoggedInCheckerFunc={isLoggedInCheckerFunc} login_url={login_url} text={text} />
    </>
  );
}


