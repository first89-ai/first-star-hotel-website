"use strict";
const ROOM_RATES = [
  { name: "STANDARD Room", price: 690 },
  { name: "Twin Room", price: 890 },
  { name: "SUPERIOR Room", price: 1090 },
  { name: "DELUXE Room", price: 1190 },
  { name: "GRAND DELUX Room", price: 1490 },
  { name: "FAMILY Room", price: 2990 },
  { name: "SUITE Room", price: 4290 },
  { name: "Kingdom Suite Room", price: 6990 }
];
const formatTHB = value => new Intl.NumberFormat("th-TH").format(value);
const grid = document.getElementById("roomsGrid");
if (grid) {
  grid.innerHTML = ROOM_RATES.map(room =>
    '<article class="card"><div class="room-icon" aria-hidden="true">✦</div><h3>' + room.name + '</h3><strong>฿' + formatTHB(room.price) + ' <small>เริ่มต้น / คืน</small></strong><a class="btn light" href="#booking">สอบถามห้องนี้</a></article>'
  ).join("");
}