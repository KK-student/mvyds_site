import VideoCell from '../components/VideoCell.jsx';

export default function GridVideosContainer({ video_ids }) {
  let video_cells = [];
  for (let video_id of video_ids) {
    video_cells.push(<VideoCell key={video_id} id={video_id} />);
  }
  return (
    <>
      <div className="grid-videos-container">
        {...video_cells}
      </div>
    </>
  );
}
