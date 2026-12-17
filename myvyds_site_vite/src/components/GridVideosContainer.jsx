import { useState } from 'react';

import VideoCell from '../components/video/VideoCell.jsx';

export default function GridVideosContainer({ video_ids, extra_menu_items }) {
  let video_cells = [];
  for (let video_id of video_ids) {
    video_cells.push(<VideoCell key={video_id} id={video_id} extra_menu_items={extra_menu_items} />);
  }
  return (
    <>
      <div className="grid-videos-container">
        {...video_cells}
      </div>
    </>
  );
}
