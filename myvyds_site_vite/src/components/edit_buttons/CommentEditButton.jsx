import EditButton from './EditButton.jsx';

import { isLoggedInMyvyds } from '../../misc_functions.js';

export default function CommentEditButton({ onClickEdit }) {
  return (
    <>
      <EditButton onClickEdit={onClickEdit} class_names={"comment-edit-button"} check_login={true} isLoggedInCheckerFunc={isLoggedInMyvyds} />
    </>
  );
}
