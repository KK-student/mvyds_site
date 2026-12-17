import EditButton from './EditButton.jsx';

export default function VideoDescriptionEditButton({ onClickEditDescription, text = "Edit Description" }) {
  return (
    <>
      <EditButton onClickEdit={onClickEditDescription} button_options={{}} class_names={`video-description-edit-button`} check_login={true} text={text} />
    </>
  );
}

