import React, { useState, useEffect, useMemo } from "react";
import ReactDOM from "react-dom";

declare global {
  interface Window {
    selectMenu: { init: () => void };
    iconInput: { init: () => void };
  }
}

// figma-plugin-cs
import "./lib/figma-plugin-ds/icon-input";
import "./lib/figma-plugin-ds/select-menu";
import "./lib/figma-plugin-ds/index.css";

import SearchInput from "./components/SearchInput";
import Settings from "./components/Settings";

import { countries, type Country, type Ratio } from "./lib/flag-icons";
import { includes, toDataURI } from "./lib/utils";

import "./ui.css";

const App = () => {
  const [query, setQuery] = useState("");
  const [ratio, setRatio] = useState<Ratio>("4x3");

  useEffect(() => {
    // need to be called when content is rendered
    window.selectMenu.init();
    window.iconInput.init();
  }, []);

  const images = useMemo(
    () =>
      new Map(countries.map((c) => [c.code, toDataURI(c[`flag_${ratio}`])])),
    [ratio],
  );

  const flags = countries.filter(({ name, code }) => {
    const matchesQuery = includes(name, query) || query === code;
    return matchesQuery;
  });

  const onCreate = (flag: Country) => {
    const svg = flag[`flag_${ratio}`];
    parent.postMessage(
      {
        pluginMessage: {
          type: "create-flag",
          svg,
          ratio,
          name: flag.name,
          code: flag.code,
        },
      },
      "*",
    );
  };

  return (
    <div>
      <div className="header">
        <SearchInput onChange={setQuery} />
        <Settings ratio={ratio} onChangeRatio={setRatio} />
      </div>
      <div className="content">
        <div className="flags">
          {flags.map((flag) => (
            <div
              onClick={() => onCreate(flag)}
              className="flag"
              key={flag.code}
            >
              <img src={images.get(flag.code)} />
              <div className="flag-name">{flag.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

ReactDOM.render(<App />, document.getElementById("react-page"));
