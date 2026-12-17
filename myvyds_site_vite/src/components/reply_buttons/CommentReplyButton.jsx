import ReplyButton from './ReplyButton.jsx';

import { isLoggedInMyvyds } from '../../misc_functions.js';

export default function CommentReplyButton({ showFormFunction, is_form_shown = false }) {
  return (
    <>
      <ReplyButton class_names="comment-reply-button" onClickAction={() => {
        if (!is_form_shown) {
          showFormFunction();
        }
      }} check_login={true} isLoggedInCheckerFunc={isLoggedInMyvyds} />
    </>
  );
}
