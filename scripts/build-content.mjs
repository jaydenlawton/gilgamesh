import fs from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
const story = new Compiler(
  fs.readFileSync("story/cedar.ink", "utf8"),
).Compile();
fs.writeFileSync("public/cedar.json", story.ToJson());
// Standard Tiled JSON object layers. Edit this file in Tiled, then save directly.
const rect = (
  id,
  name,
  x,
  y,
  width,
  height,
  type = "ground",
  properties = [],
) => ({
  id,
  name,
  x,
  y,
  width,
  height,
  rotation: 0,
  visible: true,
  type,
  properties,
});
const objects = [
  rect(1, "entry", 0, 465, 850, 120),
  rect(2, "far bank", 1150, 465, 1800, 120),
  rect(3, "arena", 2950, 465, 890, 120),
  rect(4, "root step", 420, 410, 130, 55),
  rect(5, "root step", 600, 365, 100, 30),
  rect(6, "forest ledge", 1480, 405, 160, 60),
  rect(7, "forest ledge", 1810, 355, 140, 30),
  rect(8, "forest ledge", 2180, 410, 170, 55),
  rect(9, "bridge", 850, 465, 300, 30, "bridge"),
];
const markers = [
  rect(10, "spawn", 120, 400, 0, 0, "spawn"),
  rect(11, "enkidu bridge", 760, 430, 0, 0, "interaction"),
  rect(12, "guardian threshold", 2770, 430, 0, 0, "interaction"),
  rect(13, "humbaba", 3440, 400, 0, 0, "boss"),
];
fs.writeFileSync(
  "public/maps/cedar.json",
  JSON.stringify(
    {
      compressionlevel: -1,
      height: 18,
      width: 120,
      infinite: false,
      orientation: "orthogonal",
      renderorder: "right-down",
      tiledversion: "1.11.0",
      tileheight: 32,
      tilewidth: 32,
      type: "map",
      version: "1.10",
      nextlayerid: 3,
      nextobjectid: 14,
      layers: [
        {
          id: 1,
          name: "terrain",
          type: "objectgroup",
          opacity: 1,
          visible: true,
          x: 0,
          y: 0,
          objects,
        },
        {
          id: 2,
          name: "markers",
          type: "objectgroup",
          opacity: 1,
          visible: true,
          x: 0,
          y: 0,
          objects: markers,
        },
      ],
      tilesets: [],
    },
    null,
    2,
  ),
);
