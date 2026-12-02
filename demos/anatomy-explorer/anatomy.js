/* Original anterior-view educational anatomy illustration. Coordinates are schematic. */
(() => {
  const P = (d, attrs = '') => `<path d="${d}" ${attrs}/>`;
  const G = (id, anchor, content, attrs = '') => `<g class="structure" data-id="${id}" data-anchor="${anchor}" ${attrs}>${content}</g>`;
  const bone = 'fill="url(#atlasBone)" stroke="#a5977e" stroke-width="1.2" stroke-linejoin="round"';
  const fineBone = 'fill="none" stroke="#d5c8aa" stroke-linecap="round" stroke-linejoin="round"';
  const blood = (d, color, width = 5) => P(d, `class="vessel-shadow" fill="none" stroke="${color === '#b9554f' ? '#713e39' : '#3e596e'}" stroke-opacity=".35" stroke-width="${width+1.5}" stroke-linecap="round" stroke-linejoin="round"`) + P(d, `class="vessel-core" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`) + P(d, `class="vessel-sheen" fill="none" stroke="${color === '#b9554f' ? '#edb4a2' : '#b9d2df'}" stroke-opacity=".7" stroke-width="${width*.27}" stroke-linecap="round" stroke-linejoin="round" transform="translate(-.55 -.55)" pointer-events="none"`) + P(d, `class="vessel-hit" fill="none" stroke="transparent" stroke-width="${Math.max(width + 6, 12)}" pointer-events="stroke"`);
  const artery = '#b9554f', vein = '#5382a3';
  let vertebrae = '';
  for (let i = 0; i < 25; i++) {
    const vy = 158 + i * 11.8, vw = 13 + i * .35;
    vertebrae += `<rect x="${320-vw/2}" y="${vy}" width="${vw}" height="9.6" rx="3" fill="url(#atlasBone)" stroke="#a5977e" stroke-width=".7"/>`;
  }
  let ribPaths = '';
  for (let i = 0; i < 9; i++) {
    const yy = 220+i*12.1, edge = 55 + Math.sin((i/8)*Math.PI)*14 - Math.max(i-5,0)*6;
    const by = yy+14+(i*.9);
    ribPaths += P(`M 316 ${yy} C ${320-edge+15} ${yy-15}, ${320-edge-9} ${yy+2}, ${320-edge} ${by} C ${320-edge+14} ${by+12}, 298 ${by+12}, 315 ${yy+7}`, `${fineBone} stroke-width="4.3"`);
    ribPaths += P(`M 324 ${yy} C ${320+edge-15} ${yy-15}, ${320+edge+9} ${yy+2}, ${320+edge} ${by} C ${320+edge-14} ${by+12}, 342 ${by+12}, 325 ${yy+7}`, `${fineBone} stroke-width="4.3"`);
  }
  let lungTexture = '';
  const bronchi = [
    'M 320 242 L 292 258 L 279 285 M 292 258 L 275 268 L 267 286 M 279 285 L 269 307 M 279 285 L 290 313 M 292 258 L 300 285 L 303 309',
    'M 320 242 L 346 259 L 363 280 M 346 259 L 368 268 L 378 288 M 363 280 L 374 311 M 363 280 L 354 299 M 346 259 L 340 276'
  ];
  lungTexture = bronchi.map(d => P(d, 'fill="none" stroke="#f2cbd0" stroke-width="2" stroke-linecap="round" opacity=".62"')).join('');
  const intestines = [
    'M 288 425 C 312 413 347 420 350 431 C 351 440 289 433 286 444 C 284 455 349 448 352 458 C 354 468 300 465 290 470',
    'M 292 431 C 303 430 318 431 318 440 C 319 447 301 447 302 455 C 302 460 317 461 328 459',
    'M 335 426 C 322 426 325 438 336 438 C 349 438 346 446 333 448'
  ].map(d=>P(d,'fill="none" stroke="#bd8d83" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"')+P(d,'fill="none" stroke="#e3b8a0" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"')).join('');
  const colonD = 'M 273 472 C 264 471 262 457 264 443 L 263 421 C 261 407 274 405 286 409 C 306 413 334 411 354 406 C 369 402 376 409 374 423 L 372 452 C 372 466 365 475 353 476 C 342 476 334 475 331 487 L 328 499';
  let colonDetails = '';
  for (let i=0;i<6;i++) {
    colonDetails += P(`M ${276+i*15} ${408+(i%2)*2} l -1 8`,'stroke="#d3a7b3" stroke-width="2" fill="none"');
  }
  for (let i=0;i<4;i++) {
    colonDetails += P(`M 259 ${423+i*11} l 9 1 M 368 ${423+i*11} l 10 1`,'stroke="#d3a7b3" stroke-width="2" fill="none"');
  }
  let brainFolds = '';
  ['M 289 82 C 291 70 302 69 305 80 C 307 86 298 89 299 96', 'M 299 64 C 309 61 316 65 313 75 C 310 86 318 86 317 96', 'M 286 99 C 290 106 302 104 306 112', 'M 290 91 C 283 85 284 77 290 73', 'M 310 101 C 302 94 307 89 313 88', 'M 329 67 C 338 61 345 70 341 77 C 335 84 345 89 347 98', 'M 350 75 C 362 75 364 86 356 92 C 347 97 353 107 344 112', 'M 328 83 C 336 80 340 88 334 94 C 327 101 334 106 331 114', 'M 356 100 C 364 102 362 110 353 114'].forEach(d=>{brainFolds+=P(d,'fill="none" stroke="#b3a4c5" stroke-width="2.2" stroke-linecap="round" opacity=".9"');});
  const upperArmRight = 'M 235 219 C 241 214 248 220 244 230 L 224 341 C 224 347 230 350 224 357 C 220 363 212 362 211 356 C 206 351 214 345 214 340 L 230 230 C 224 224 228 219 235 219 Z';
  const forearmRadius = 'M 211 366 C 219 362 224 367 220 374 C 212 407 204 449 195 483 C 195 490 185 490 185 483 C 191 448 201 401 208 374 C 204 370 205 368 211 366 Z';
  const forearmUlna = 'M 220 361 C 228 366 222 373 220 379 L 205 478 C 205 483 199 484 198 480 L 213 380 C 210 375 211 369 214 366 Z';
  const femurShape = 'M 285 487 C 293 478 304 487 301 496 C 299 503 290 502 286 498 L 282 514 L 279 662 C 278 673 286 676 283 686 C 277 693 261 690 261 682 C 259 675 267 672 267 662 L 270 516 C 267 507 271 501 277 499 C 277 492 279 489 285 487 Z';
  const tibiaShape = 'M 267 708 C 264 701 280 700 282 708 L 275 869 C 274 878 280 884 276 891 C 272 896 262 893 261 888 L 265 874 L 265 728 Z';
  const fibulaShape = 'M 256 711 C 258 706 263 706 263 713 L 257 870 C 256 880 258 887 253 892 C 249 892 248 885 250 880 L 252 724 C 250 718 252 713 256 711 Z';
  const mirror = content=>`<g transform="translate(640 0) scale(-1 1)">${content}</g>`;
  const footBones = (x) => `<g transform="translate(${x} 0)" ${fineBone} stroke-width="3.1"><path d="M 0 897 L -5 914 L -20 934 M 2 904 L 1 924 L -9 945 M 6 907 L 10 927 L 4 947 M 11 909 L 19 926 L 17 944 M 15 909 L 27 925 L 29 939"/><path d="M -2 912 L 14 914 M -7 920 L 20 921" stroke-width="4.6"/></g>`;
  const handBones = (mirrorSide=false)=> {
    let hand = '<g fill="none" stroke="#c9bc9f" stroke-linecap="round" stroke-width="2.7"><path d="M 188 494 L 180 512 L 161 525 M 188 499 L 181 530 L 177 551 M 194 499 L 191 531 L 190 558 M 199 498 L 201 529 L 203 551 M 203 495 L 210 522 L 217 540"/><path d="M 185 500 L 202 499 M 183 505 L 204 503" stroke-width="5"/></g>';
    return mirrorSide ? mirror(hand) : hand;
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 1000" class="anatomy-svg" role="img" aria-label="人体解剖前面观，可选择器官、动脉、静脉、骨骼和神经结构">
  <title>人体解剖互动图</title><desc>成人全身前面观的分层教学示意。画面左侧是人体右侧，器官、血管和骨骼均可点击查看。</desc>
  <defs>
    <linearGradient id="atlasSkin" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#9eb8c4" stop-opacity=".09"/><stop offset=".44" stop-color="#d7e2e6" stop-opacity=".2"/><stop offset=".68" stop-color="#b4cad5" stop-opacity=".14"/><stop offset="1" stop-color="#8daab9" stop-opacity=".08"/></linearGradient>
    <linearGradient id="atlasBone" x1="0" y1="0" x2="1" y2=".35"><stop stop-color="#a99c82"/><stop offset=".35" stop-color="#e4dbc5"/><stop offset=".6" stop-color="#eae1cc"/><stop offset="1" stop-color="#b8a98d"/></linearGradient>
    <linearGradient id="atlasLung" x1="0" y1="0" x2="1" y2=".9"><stop stop-color="#dfacb1"/><stop offset=".55" stop-color="#c98c98"/><stop offset="1" stop-color="#996b7c"/></linearGradient>
    <linearGradient id="atlasHeart" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#e6a098"/><stop offset=".4" stop-color="#c86870"/><stop offset="1" stop-color="#963f57"/></linearGradient>
    <linearGradient id="atlasLiver" x1="0" y1="0" x2="1" y2=".8"><stop stop-color="#c58a78"/><stop offset=".4" stop-color="#ac7168"/><stop offset="1" stop-color="#875264"/></linearGradient>
    <linearGradient id="atlasStomach" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e9c2a4"/><stop offset=".65" stop-color="#d5a18c"/><stop offset="1" stop-color="#af7981"/></linearGradient>
    <linearGradient id="atlasKidney" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d79b91"/><stop offset=".5" stop-color="#b76b77"/><stop offset="1" stop-color="#884a61"/></linearGradient>
    <linearGradient id="atlasColon" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#cea4af"/><stop offset="1" stop-color="#946b88"/></linearGradient>
    <linearGradient id="atlasBrain" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e0cbdc"/><stop offset=".55" stop-color="#c0accf"/><stop offset="1" stop-color="#9586b4"/></linearGradient>
  </defs>
  <g class="body-silhouette" fill="url(#atlasSkin)" stroke="#a3bbc6" stroke-opacity=".38" stroke-width="1.25" stroke-linejoin="round">
    <path d="M 302 47 C 288 50 280 64 279 81 L 279 105 C 270 96 267 108 274 119 L 282 124 C 288 143 298 153 307 157 L 306 179 C 300 190 282 194 263 198 C 245 194 228 201 219 216 C 210 239 207 274 202 302 L 195 350 C 184 374 183 394 180 418 L 172 482 C 166 492 156 501 153 514 C 151 521 156 525 163 515 L 169 508 L 165 539 C 163 547 170 550 173 541 L 180 520 L 177 552 C 176 560 183 561 185 553 L 191 524 L 191 559 C 192 567 199 566 200 557 L 203 526 L 207 551 C 209 557 216 554 214 547 L 212 518 L 218 539 C 220 545 225 541 223 534 L 218 502 C 216 494 211 489 207 482 L 224 417 L 234 369 C 244 346 246 322 251 292 L 251 316 C 254 347 261 365 263 391 C 264 412 252 434 250 458 C 245 478 247 493 255 510 C 250 542 246 582 249 618 C 249 646 254 667 254 688 C 248 714 245 746 249 775 C 251 801 256 825 256 850 L 253 892 C 251 909 239 920 228 932 C 221 938 223 946 234 948 L 267 951 C 279 953 287 949 289 942 L 286 915 L 287 883 C 290 852 301 824 298 793 C 297 755 288 725 291 700 C 296 674 301 650 304 621 L 314 552 C 316 535 318 525 320 522 C 322 525 324 535 326 552 L 336 621 C 339 650 344 674 349 700 C 352 725 343 755 342 793 C 339 824 350 852 353 883 L 354 915 L 351 942 C 353 949 361 953 373 951 L 406 948 C 417 946 419 938 412 932 C 401 920 389 909 387 892 L 384 850 C 384 825 389 801 391 775 C 395 746 392 714 386 688 C 386 667 391 646 391 618 C 394 582 390 542 385 510 C 393 493 395 478 390 458 C 388 434 376 412 377 391 C 379 365 386 347 389 316 L 389 292 C 394 322 396 346 406 369 L 416 417 L 433 482 C 429 489 424 494 422 502 L 417 534 C 415 541 420 545 422 539 L 428 518 L 426 547 C 424 554 431 557 433 551 L 437 526 L 440 557 C 441 566 448 567 449 559 L 449 524 L 455 553 C 457 561 464 560 463 552 L 460 520 L 467 541 C 470 550 477 547 475 539 L 471 508 L 477 515 C 484 525 489 521 487 514 C 484 501 474 492 468 482 L 460 418 C 457 394 456 374 445 350 L 438 302 C 433 274 430 239 421 216 C 412 201 395 194 377 198 C 358 194 340 190 334 179 L 333 157 C 342 153 352 143 358 124 L 366 119 C 373 108 370 96 361 105 L 361 81 C 360 64 352 50 338 47 C 328 43 312 43 302 47 Z"/>
  </g>
  <g class="surface-contours" fill="none" stroke="#bad0d9" stroke-opacity=".13" stroke-width="1.15" pointer-events="none">
    <path d="M 307 162 Q 320 169 333 162 M 299 184 L 285 208 M 341 184 L 355 208 M 247 221 Q 279 203 311 218 M 329 218 Q 361 203 393 221 M 256 247 Q 283 259 308 246 M 332 246 Q 357 259 384 247 M 320 204 L 320 407 M 277 348 Q 296 359 313 353 M 327 353 Q 344 359 363 348 M 278 373 Q 297 383 312 376 M 328 376 Q 343 383 362 373 M 280 399 Q 298 408 313 402 M 327 402 Q 342 408 360 399 M 317 420 Q 320 427 323 420 M 267 450 L 312 484 M 373 450 L 328 484 M 267 523 Q 280 563 277 614 M 373 523 Q 360 563 363 614 M 267 705 Q 283 714 285 724 M 373 705 Q 357 714 355 724 M 259 759 Q 278 788 269 844 M 381 759 Q 362 788 371 844 M 210 247 L 222 324 M 430 247 L 418 324 M 191 394 L 188 465 M 449 394 L 452 465"/>
    <path d="M 294 105 Q 299 102 304 105 M 336 105 Q 341 102 346 105 M 320 108 L 316 121 L 323 121 M 310 134 Q 320 138 330 134" stroke-opacity=".28"/>
  </g>

  <g class="anatomy-layer" data-layer="skeleton">
    ${G('scapula','268,243',P('M 244 217 C 254 213 269 217 284 228 L 272 274 C 259 262 245 241 244 217 Z',`${bone} stroke-dasharray="3 3" opacity=".72"`)+P('M 396 217 C 386 213 371 217 356 228 L 368 274 C 381 262 395 241 396 217 Z',`${bone} stroke-dasharray="3 3" opacity=".72"`),'data-depth="posterior"')}
    ${G('spine','320,380',vertebrae+P('M 309 452 L 331 452 L 328 481 L 320 492 L 312 481 Z',bone))}
    ${G('skull','320,99',P('M 292 60 C 306 48 335 48 348 60 C 359 71 358 94 354 108 L 344 117 L 340 139 Q 320 152 300 139 L 296 117 L 286 108 C 282 94 281 71 292 60 Z',bone)+`<ellipse cx="302" cy="100" rx="10.5" ry="9" fill="#5c6670"/><ellipse cx="338" cy="100" rx="10.5" ry="9" fill="#5c6670"/>`+P('M 320 106 L 313 120 L 327 120 Z','fill="#5c6670"')+P('M 301 128 Q 320 134 339 128 M 302 136 Q 320 143 338 136','fill="none" stroke="#8c806d" stroke-width="2"')+P('M 308 130 L 308 138 M 315 132 L 315 140 M 322 133 L 322 141 M 329 132 L 329 140 M 336 130 L 336 137','fill="none" stroke="#b3a58a" stroke-width="1"'))}
    ${G('clavicle','285,211',P('M 312 207 C 297 212 288 214 275 208 C 261 201 250 208 239 216 M 328 207 C 343 212 352 214 365 208 C 379 201 390 208 401 216',`${fineBone} stroke-width="7"`))}
    ${G('ribs','269,289',ribPaths)}
    ${G('sternum','320,261',P('M 313 213 Q 320 208 327 213 L 326 232 L 324 294 L 320 312 L 316 294 L 314 232 Z',bone))}
    ${G('pelvis','282,464',P('M 276 428 C 260 423 250 436 253 454 C 256 470 264 480 278 485 C 284 485 291 478 299 480 L 309 502 L 320 508 L 331 502 L 341 480 C 349 478 356 485 362 485 C 376 480 384 470 387 454 C 390 436 380 423 364 428 L 339 443 L 331 454 L 328 475 L 320 479 L 312 475 L 309 454 L 301 443 Z',bone)+P('M 282 475 C 265 480 267 498 283 500 C 298 502 303 488 296 482 M 358 475 C 375 480 373 498 357 500 C 342 502 337 488 344 482','fill="none" stroke="#c6b89c" stroke-width="6"'))}
    ${G('humerus','225,292',P(upperArmRight,bone)+mirror(P(upperArmRight,bone)))}
    ${G('radius','195,433',P(forearmRadius,bone)+mirror(P(forearmRadius,bone)))}
    ${G('ulna','211,415',P(forearmUlna,bone)+mirror(P(forearmUlna,bone)))}
    ${G('femur','278,587',P(femurShape,bone)+mirror(P(femurShape,bone)))}
    ${G('patella','272,695',`<ellipse cx="272" cy="696" rx="10" ry="12" ${bone}/><ellipse cx="368" cy="696" rx="10" ry="12" ${bone}/>`)}
    ${G('tibia','271,791',P(tibiaShape,bone)+mirror(P(tibiaShape,bone)))}
    ${G('fibula','254,790',P(fibulaShape,bone)+mirror(P(fibulaShape,bone)))}
    <g class="terminal-bones" opacity=".82">${handBones()}${handBones(true)}${footBones(269)}${mirror(footBones(269))}</g>
  </g>

  <g class="anatomy-layer" data-layer="nervous">
    ${G('spinalcord','320,291',P('M 320 137 C 317 180 321 214 320 248 L 320 401 L 320 418','fill="none" stroke="#e2c17f" stroke-width="7.5" stroke-linecap="round"')+Array.from({length:16},(_,i)=>{
      const yy=191+i*13;
      return P(`M 318 ${yy} Q 302 ${yy-2} ${293-i*.4} ${yy+8} M 322 ${yy} Q 338 ${yy-2} ${347+i*.4} ${yy+8}`,'fill="none" stroke="#dab777" stroke-width="1.8" stroke-linecap="round"');
    }).join('')+P('M 320 415 L 315 441 M 321 415 L 325 443 M 318 415 L 310 438 M 323 415 L 330 438','fill="none" stroke="#c6a56c" stroke-width="1.4" stroke-dasharray="2 3"'),'data-depth="posterior"')}
    ${G('cerebellum','321,131',P('M 294 122 C 299 113 311 115 320 121 C 329 115 341 113 346 122 C 352 130 342 141 329 140 L 320 136 L 311 140 C 298 141 288 130 294 122 Z','fill="#c6a7c3" stroke="#8f739f" stroke-width="1.2" stroke-dasharray="3 2"')+P('M 298 125 Q 307 122 315 127 M 298 131 Q 307 128 315 132 M 325 127 Q 334 122 342 125 M 325 132 Q 334 128 342 131','fill="none" stroke="#92789f" stroke-width="1.4"'),'data-depth="posterior"')}
    ${G('brain','319,86',P('M 320 62 C 313 54 302 55 296 62 C 283 63 277 77 281 88 C 274 102 285 116 299 116 C 306 124 315 120 320 117 C 325 120 334 124 341 116 C 355 116 366 102 359 88 C 363 77 357 63 344 62 C 338 55 327 54 320 62 Z','fill="url(#atlasBrain)" stroke="#a28db4" stroke-width="1.4"')+brainFolds+P('M 320 63 L 320 116','fill="none" stroke="#927fa9" stroke-width="1.4"'))}
  </g>

  <g class="anatomy-layer" data-layer="organs">
    ${G('kidneys','276,401',P('M 280 379 C 263 373 254 389 255 404 C 254 421 265 431 278 426 C 287 422 289 414 283 409 C 275 405 276 397 284 392 C 290 387 287 382 280 379 Z','fill="url(#atlasKidney)" stroke="#e0b7b4" stroke-width="1.1" stroke-dasharray="3 2"')+P('M 360 371 C 377 365 386 381 385 396 C 386 413 375 423 362 418 C 353 414 351 406 357 401 C 365 397 364 389 356 384 C 350 379 353 374 360 371 Z','fill="url(#atlasKidney)" stroke="#e0b7b4" stroke-width="1.1" stroke-dasharray="3 2"')+P('M 280 394 Q 269 403 279 415 M 360 386 Q 371 395 361 407','fill="none" stroke="#885165" stroke-width="2"'),'data-depth="posterior"')}
    ${G('ureters','299,454',P('M 282 410 C 291 422 286 447 299 467 L 310 494 M 358 402 C 349 418 354 444 342 465 L 330 494','fill="none" stroke="#dbc4a0" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="4 2"'),'data-depth="posterior"')}
    ${G('trachea','320,216',P('M 314 194 L 314 240 L 294 255 M 326 194 L 326 240 L 347 256','fill="none" stroke="#c7c8bd" stroke-width="4.5" stroke-linejoin="round"')+P('M 320 195 L 320 240','fill="none" stroke="#a3bdbd" stroke-width="11"')+Array.from({length:8},(_,i)=>P(`M 315 ${198+i*5} L 325 ${198+i*5}`,'stroke="#e3e1cf" stroke-width="1.7" fill="none"')).join('')+P('M 319 239 L 294 256 M 321 239 L 347 256','fill="none" stroke="#b9c9be" stroke-width="6" stroke-linecap="round"'))}
    ${G('lungs','275,281',P('M 304 219 C 294 214 276 224 265 242 C 252 263 246 291 250 316 C 251 327 257 335 269 337 C 283 339 298 331 307 324 L 309 251 C 309 236 310 226 304 219 Z','fill="url(#atlasLung)" stroke="#e4b0b6" stroke-width="1.2"')+P('M 336 219 C 346 214 364 224 375 242 C 388 263 394 291 390 316 C 389 328 382 336 372 337 C 361 338 349 333 343 329 C 352 314 343 299 332 292 L 331 252 C 331 236 330 226 336 219 Z','fill="url(#atlasLung)" stroke="#e4b0b6" stroke-width="1.2"')+lungTexture+P('M 253 278 Q 281 289 307 273 M 255 315 Q 280 292 305 288 M 335 263 Q 359 292 388 306','fill="none" stroke="#986c7e" stroke-width="1.5" opacity=".75"'))}
    ${G('heart','336,302',P('M 328 270 C 316 270 306 282 309 295 C 310 309 322 327 346 341 C 355 327 364 310 358 294 C 355 283 343 280 339 281 C 337 273 334 269 328 270 Z','fill="url(#atlasHeart)" stroke="#efb1a6" stroke-width="1.2"')+P('M 329 274 Q 320 287 329 302 L 346 333 M 332 298 Q 341 304 353 304 M 335 308 L 341 319 M 325 298 L 317 307','fill="none" stroke="#ed9b8e" stroke-width="1.6" stroke-linecap="round"')+P('M 323 278 L 321 259 M 334 281 C 330 264 334 253 342 253','fill="none" stroke="#b25c68" stroke-width="6" stroke-linecap="round"'))}
    ${G('thyroid','320,184',P('M 315 181 C 312 173 301 174 302 184 C 301 193 306 201 313 198 L 317 191 L 323 191 L 327 198 C 334 201 339 193 338 184 C 339 174 328 173 325 181 Z','fill="#dba484" stroke="#f1c5a5" stroke-width="1"')+P('M 309 180 L 309 192 M 331 180 L 331 192','stroke="#b77e6c" stroke-width="1.2" fill="none"'))}
    ${G('spleen','385,370',P('M 384 348 C 373 351 371 369 376 383 C 380 397 390 393 396 380 C 400 366 396 345 384 348 Z','fill="#aa8eb7" stroke="#d2bad8" stroke-width="1.2"')+P('M 382 358 Q 389 368 382 382','fill="none" stroke="#80688f" stroke-width="1.4"'))}
    ${G('pancreas','338,397',P('M 300 386 C 312 380 320 386 329 386 C 348 389 362 380 374 385 C 384 389 381 396 371 398 L 334 406 C 320 408 314 400 307 404 C 296 410 289 400 294 392 Z','fill="#d6b485" stroke="#efcc9a" stroke-width="1.2"')+P('M 301 394 Q 333 399 371 390','fill="none" stroke="#aa895d" stroke-width="1.4"')+Array.from({length:7},(_,i)=>P(`M ${309+i*8} ${388+(i%2)*2} l 3 9`,'fill="none" stroke="#b8986d" stroke-width="1"')).join(''),'data-depth="posterior"')}
    ${G('stomach','352,375',P('M 338 334 L 337 350 C 349 348 358 350 367 361 C 381 375 379 395 367 402 C 355 410 343 401 339 389 C 335 381 326 384 323 390 C 315 392 311 385 317 378 C 321 374 329 375 332 368 C 336 358 329 343 331 334 Z','fill="url(#atlasStomach)" stroke="#f0c9b4" stroke-width="1.2"')+P('M 345 360 C 356 361 365 374 363 385 M 340 370 C 351 369 358 381 354 393','fill="none" stroke="#ba8981" stroke-width="1.8" stroke-linecap="round"'))}
    ${G('liver','282,358',P('M 253 349 C 269 335 292 337 310 341 C 327 345 346 342 357 351 C 350 363 331 369 312 371 C 297 375 286 387 268 382 C 256 378 250 365 253 349 Z','fill="url(#atlasLiver)" stroke="#d2a08b" stroke-width="1.2"')+P('M 312 343 Q 305 355 308 372 M 260 353 Q 279 346 297 351','fill="none" stroke="#d09a84" stroke-width="1.2" opacity=".65"'))}
    ${G('gallbladder','285,383',P('M 289 371 C 285 377 276 380 276 387 C 276 397 284 400 289 393 C 293 387 289 379 292 373','fill="#94b197" stroke="#bfd0a5" stroke-width="1.2"')+P('M 290 373 L 299 369 L 302 378','fill="none" stroke="#97b696" stroke-width="2.2" stroke-linecap="round"'))}
    ${G('smallintestine','320,448',intestines)}
    ${G('colon','269,441',P(colonD,'fill="none" stroke="#835b79" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"')+P(colonD,'fill="none" stroke="url(#atlasColon)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"')+colonDetails+P('M 271 474 Q 277 483 272 488','fill="none" stroke="#ad8299" stroke-width="3" stroke-linecap="round"'))}
    ${G('bladder','320,503',P('M 302 492 C 309 487 331 487 338 492 C 346 503 335 518 322 522 L 320 528 L 318 522 C 305 518 294 503 302 492 Z','fill="#c1b58b" stroke="#e5d2a4" stroke-width="1.2"')+P('M 307 497 Q 320 493 333 497','fill="none" stroke="#e8d5ae" stroke-width="1.3"')+P('M 320 524 L 320 535','fill="none" stroke="#cdbb94" stroke-width="3" stroke-linecap="round"'))}
  </g>

  <g class="anatomy-layer" data-layer="veins">
    ${G('venacava','307.5,383.9',blood('M 315.6 246.2 C 309.8 257.1 311.6 271.7 311.6 288.1',vein,8)+blood('M 307.5 317.2 C 308.1 343.3 306.9 376 308.6 402.1 L 309.2 421.5',vein,5))}
    ${G('jugular','305.2,192.9',blood('M 301.1 162.5 C 305.7 182.5 304 203.2 305.7 223.2 M 340.1 161.9 C 336 183.1 336.6 205.6 336 224.4',vein,4.7))}
    ${G('subclavianvein','267.3,223.2',blood('M 306.9 235.3 C 296.4 220.8 282.4 217.1 266.1 223.8 C 249.8 231.7 235.3 242.6 227.1 253.5 M 322.6 233.5 C 334.8 222.6 347.7 218.3 365.7 227.4 C 379.7 235.9 391.9 247.4 399.5 263.8',vein,4.7))}
    <g class="vascular-continuation" pointer-events="none" opacity=".78">${blood('M 235 223 L 220 266 L 207 350 L 188 480 M 405 224 L 421 269 L 435 350 L 452 480',vein,4.7)+blood('M 188 481 L 180 506 L 171 519 M 188 481 L 193 510 L 194 546 M 452 481 L 460 506 L 469 519 M 452 481 L 447 510 L 446 546',vein,2.4)}</g>
    ${G('renalvein','338.9,363.3',blood('M 307.5 349.9 C 295.8 356.6 283.6 358.4 272 363.3 M 311 356.6 C 327.3 365.7 343.6 365.1 353.5 363.9',vein,4.6))}
    ${G('iliacvein','348.2,458.5',blood('M 309.2 421.5 C 301.7 443.9 280.1 455.5 276 477.3 M 309.2 421.5 C 320.9 437.3 347.1 452.4 356.4 471.8 L 359.9 480.3',vein,6.2))}
    ${G('femoralvein','273.1,565.9',blood('M 276 479.7 C 267.3 507 269.6 531.9 273.1 559.2 C 276.6 588.3 281.3 615.6 286.5 638.6 M 358.7 478.5 C 365.1 507.6 368.6 535.5 368 561.6 C 366.9 588.9 362.2 615.6 357 639.2',vein,5.5))}
    <g class="vascular-continuation" pointer-events="none" opacity=".78">${blood('M 281 666 L 281 690 L 277 775 L 274 886 M 359 666 L 359 690 L 363 775 L 366 886',vein,5.5)+blood('M 278 710 L 257 779 L 261 883 M 362 710 L 383 779 L 379 883',vein,2.6)}</g>
    ${G('pulmonaryvein','348.2,295.4',blood('M 270.2 271.1 C 278.4 274.7 286.5 277.2 294.7 277.2 M 275.5 289.9 C 282.4 288.1 288.8 286.9 294.7 286.9 M 331.4 282 C 339.5 279.6 348.8 276.6 357.6 272.9 M 334.8 293.5 C 343.6 295.4 351.2 299.6 361 302',vein,4.4))}
  </g>

  <g class="anatomy-layer" data-layer="arteries">
    ${G('aorta','320.9,341.5',blood('M 315.6 275.7 C 313.3 261.4 318.5 249 326.7 247.8 C 337.2 247.8 334.8 260.8 329 269.7 M 321.5 275.1 C 319.1 310.6 322 351 321.5 388.9 L 320.9 432.8',artery,8.1))}
    ${G('carotid','301.1,186.1',blood('M 300.5 155.2 C 302.2 175.4 300.5 195 306.3 211 L 313.9 231.8 M 337.8 156.4 C 336.6 179 339.5 198.5 334.8 214 L 329.6 235.9',artery,4.8)+blood('M 300.5 155.2 C 295.8 150.5 292.9 143.4 291.2 134.5 M 337.8 156.4 C 343.6 148.7 345.3 141 346.5 132.1',artery,2.7))}
    ${G('subclavianartery','370.4,220.5',blood('M 313.3 235.9 C 301.7 218.1 278.4 214 263.8 220.5 C 252.2 223.5 241.7 229.4 233.5 240.7 M 330.8 237.1 C 337.8 218.7 351.7 214 372.1 221.7 C 385.5 228.8 391.9 240.1 396.6 252.5',artery,4.6))}
    <g class="vascular-continuation" pointer-events="none" opacity=".78">${blood('M 247 220 L 232 267 L 219 349 L 200 476 M 415 230 L 428 272 L 445 351 L 463 476',artery,4.6)+blood('M 219 349 L 208 417 L 196 480 M 445 351 L 451 416 L 464 480 M 198 480 L 188 510 L 181 536 M 198 480 L 205 509 L 208 537 M 464 480 L 451 510 L 448 538 M 464 480 L 469 509 L 474 537',artery,2.3)}</g>
    ${G('renalartery','348.2,390.1',blood('M 319.7 375.9 C 305.7 383 292.3 383.6 279 390.1 M 322 383.6 C 334.8 391.3 348.8 389.5 364 386',artery,4.5))}
    ${G('iliacartery','347.1,476.1',blood('M 320.9 432.8 C 318.5 447.7 297.6 461.3 288.8 477.9 L 279.5 499.8 M 320.9 432.8 C 323.8 448.8 344.7 462.5 352.3 479.1 L 362.8 499.8',artery,6.1))}
    ${G('femoralartery','274.3,575.8',blood('M 279.5 499.8 C 273.7 530.1 270.8 565.1 276 595.3 C 279 616.7 276.6 636.9 270.8 654.7 M 362.8 499.8 C 367.5 533.7 368 563.9 364 595.3 C 360.5 617.3 360.5 634.5 366.3 654.7',artery,5.6))}
    <g class="vascular-continuation" pointer-events="none" opacity=".78">${blood('M 272 666 L 271 690 L 267 777 L 264 890 M 368 666 L 369 690 L 373 777 L 376 890',artery,5.6)+blood('M 269 710 L 255 774 L 253 886 M 371 710 L 385 774 L 387 886 M 264 890 L 260 917 L 241 935 M 376 890 L 380 917 L 399 935',artery,2.7)}</g>
    ${G('pulmonaryartery','281.3,273.3',blood('M 313.3 269.7 C 302.2 265 291.8 270.3 275.5 276.8 M 337.8 269.1 C 347.7 269.7 355.8 274.5 364.5 282.2 M 328.4 277.4 C 327.9 269.1 330.8 261.4 338.9 260.2',artery,5.5))}
  </g>
  <g class="orientation-markers" fill="#b7cbd5" opacity=".65" font-family="system-ui,sans-serif" font-size="11" text-anchor="middle" pointer-events="none"><text x="216" y="193">R</text><text x="424" y="193">L</text></g>
</svg>`;
  window.ATLAS_SVG = svg;
})();
