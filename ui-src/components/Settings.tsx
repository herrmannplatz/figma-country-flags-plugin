import React from "react";
import type { Ratio } from "../lib/flag-icons";
import "./Settings.css";

type Props = { ratio: Ratio; onChangeRatio: (ratio: Ratio) => void };

function Settings({ ratio, onChangeRatio }: Props) {
  const segmentControlClass = (active: boolean) =>
    "segmented_control--_segment segmented_control--segment" +
    (active ? "Selected" : "Unselected");

  return (
    <div className="settings">
      <div className="settings__item">
        <div className="label">Aspect Ratio</div>
        <div className="segmented_control--container">
          <div
            onClick={() => onChangeRatio("4x3")}
            className={segmentControlClass(ratio === "4x3")}
          >
            <div className="four-by-three"></div>
          </div>
          <div
            onClick={() => onChangeRatio("1x1")}
            className={segmentControlClass(ratio === "1x1")}
          >
            <div className="one-by-one"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;
