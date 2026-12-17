import { redirectToPage } from '../../misc_functions.js';

/**
 * Represents a button with an action where the user may need to log in. If `check_login` == true and the user is not logged in, then they will be redirected to the given login page (`login_url`). 
 *
 * @param {function} onClickAction - A function to execute when the user presses the reply button. The function is given the event as it's only parameter. 
 * @param {object} button_options - Options to pass to the underlying HTML <button> tag. Example: `{type: "submit"}`. 
 * @param {string} class_names - CSS class names to give to the underlying HTML <button> tag. 
 * @param {bool} check_login - Whether or not if the site's JS should check whether or not if the user is currently logged. If this is set to true and the user is not currently logged in, they would be redirected to the given login page (`login_url`). 
 * @param {function} isLoggedInCheckerFunc - A function that checks whether or not if the user is currently logged in. Must not take any parameters. Must return true if they are currently logged in or false otherwise. 
 * @param {string} login_url - The url to which to redirect the user to in order to login. Example: "/login.html". 
 * @param {string} text - The text that the reply button should show. Default: "Reply". 
 */
export default function GenericLoggedInActionButton({ onClickAction, button_options, class_names, check_login = false, isLoggedInCheckerFunc, login_url, text }) {
  return (
    <>
      <button className={class_names} {...button_options} onClick={(e) => {
        if (check_login && !isLoggedInCheckerFunc()) {
          e.preventDefault();
          redirectToPage(login_url);
          return;
        }
        if (onClickAction != undefined) {
          e.preventDefault();
          onClickAction(e);
        }
      }}>{text}</button>
    </>
  );
}
