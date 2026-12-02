/* 局部解剖教学内容。x/y 为图板宽高百分比，左上原点；只在实际图像核对后填写。 */
(() => {
  'use strict';
  const os = slug => 'https://openstax.org/books/anatomy-and-physiology-2e/pages/' + slug;
  const source = {
    skull: os('7-2-the-skull'), shoulder: os('8-1-the-pectoral-girdle'),
    upper: os('8-2-bones-of-the-upper-limb'), thorax: os('7-4-the-thoracic-cage'),
    spine: os('7-3-the-vertebral-column'), pelvis: os('8-3-the-pelvic-girdle-and-pelvis'),
    lower: os('8-4-bones-of-the-lower-limb'), heart: os('19-1-heart-anatomy'),
    respiratory: os('22-1-organs-and-structures-of-the-respiratory-system'),
    hepatobiliary: os('23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder'),
    stomach: os('23-4-the-stomach'), intestines: os('23-5-the-small-and-large-intestines'),
    kidney: os('25-3-gross-anatomy-of-the-kidney'), urinary: os('25-2-gross-anatomy-of-urine-transport'),
    thyroid: os('17-4-the-thyroid-gland'),
    spleen: 'https://training.seer.cancer.gov/anatomy/lymphatic/components/spleen.html'
  };
  const L = (id, name, note) => ({ id, name, note, x: null, y: null });
  const V = (title, plate, description, landmarks, id = 'main') => ({ id, title, plate, description, landmarks });

  window.ATLAS_DETAILS = {
    skull: {
      intro: '颅骨由多块骨组成。局部观察时，把面部孔道、颧弓和耳周突起联系起来，区分骨面、关节及神经血管经过的开口。', source: source.skull,
      views: [V('颅骨的局部标志', 'skull', '对照面部与侧面，先找眼眶，再辨认颧弓及其下方、后方的标志。', [
        L('zygomatic-arch', '颧弓', '位于面部外侧，由颧骨与颞骨的突起相接形成，跨在颞下窝的外侧。'),
        L('infraorbital-foramen', '眶下孔', '位于上颌骨前面、眼眶下方，是眶下神经和血管经过的开口。'),
        L('mental-foramen', '颏孔', '位于下颌骨体的外面，颏神经和血管由此经过。'),
        L('external-acoustic-meatus', '外耳门', '位于颞骨外侧，通向外耳道；它不是颞下颌关节的关节窝。'),
        L('mastoid-process', '乳突', '位于外耳门后下方的颞骨突起，为部分颈部肌肉提供附着处。'),
        L('frontal-bone', '额骨', '构成前额及眼眶顶等部位，是脑颅骨的一部分。')
      ])]
    },
    clavicle: {
      intro: '锁骨连接胸骨与肩胛骨。关注两端和骨干的方向，理解肩带如何把上肢作用力传向躯干；本图还显露周围的韧带连接。', source: source.shoulder,
      views: [V('锁骨与肩带连接', 'shoulder', '本图为右肩前方斜观，锁骨内侧端在画面右侧，肩峰端在画面左侧。', [
        L('sternal-end', '胸骨端', '较粗的内侧端，与胸骨柄形成胸锁关节。'),
        L('acromial-end', '肩峰端', '较扁的外侧端，与肩胛骨肩峰形成肩锁关节。'),
        L('shaft', '锁骨体', '连接两端的弯曲骨干，内侧大部凸向前，外侧部分凹向前。')
      ])]
    },
    scapula: {
      intro: '肩胛骨的前面贴近胸壁，后面有肩胛冈。把关节盂、肩峰和喙突区分开，才能读懂肩关节附近不同骨突的空间关系。', source: source.shoulder,
      views: [V('肩胛骨与盂肱关节', 'shoulder', '主图显露肩胛骨前面，右侧为盂肱关节切面；肩胛冈位于未展示的后面。', [
        L('acromion', '肩峰', '肩胛冈向外延续的扁平突起，上方与锁骨外端相连。'),
        L('coracoid-process', '喙突', '朝前方突出的钩状骨突，位于肩关节前上方，是肌肉和韧带附着处。'),
        L('glenoid-cavity', '关节盂', '肩胛骨外侧的浅关节面，与肱骨头共同形成肩关节。'),
        L('subscapular-fossa', '肩胛下窝', '位于肩胛骨前面的宽大凹面，面向胸壁，供肩胛下肌附着。'),
        L('inferior-angle', '下角', '肩胛骨最下方的角，位于内侧缘与外侧缘会合处。')
      ])]
    },
    humerus: {
      intro: '本页聚焦肱骨近端与肩关节，展示肱骨头、外科颈和大结节。将外部骨面与内部骨小梁对照，可以区分关节面、附着区和骨组织。', source: source.upper,
      views: [V('肱骨近端与肩关节', 'shoulder', '主图观察骨面，右侧切面显示肱骨头内部的松质骨和覆盖关节面的软骨。', [
        L('head', '肱骨头', '近端圆滑的关节面，与肩胛骨关节盂相接。'),
        L('surgical-neck', '外科颈', '位于大小结节下方、近端膨大部向骨干过渡的较窄区域。'),
        L('greater-tubercle', '大结节', '肱骨近端外侧的骨性隆起，供多块肩袖肌的肌腱附着。'),
        L('shaft', '肱骨体', '从近端向下延续的长骨骨干，在这里可与近端膨大部分对照。'),
        L('spongy-bone', '肱骨头松质骨', '切面内呈网状排列的骨小梁，属于骨组织而非关节腔。')
      ])]
    },
    sternum: {
      intro: '胸骨位于胸前正中。胸骨柄、体和剑突构成纵向序列，胸骨角是辨认第二肋软骨及向下计数肋的重要标志。', source: source.thorax,
      views: [V('胸骨与肋软骨连接', 'thorax', '从上向下观察胸骨的三部分，注意胸骨角及两侧肋软骨的连接。', [
        L('jugular-notch', '颈静脉切迹', '位于胸骨柄上缘正中的凹陷，两侧邻近锁骨切迹。'),
        L('manubrium', '胸骨柄', '胸骨上方较宽的部分，与锁骨及第一肋软骨等相接。'),
        L('sternal-angle', '胸骨角', '胸骨柄与胸骨体连接处的转折，对应第二肋软骨的连接区域。'),
        L('body', '胸骨体', '胸骨中间较长的部分，两侧与多对肋软骨连接。'),
        L('xiphoid-process', '剑突', '位于胸骨最下端，形态与骨化程度可有个体差异。')
      ])]
    },
    ribs: {
      intro: '肋骨后端连接胸椎，前方多经肋软骨联系胸骨。本图主要观察前方连接和肋骨体；后端的肋头、肋颈没有在此单独显露。', source: source.thorax,
      views: [V('胸廓与胸肋连接', 'thorax', '左侧为胸廓前面观，右侧放大胸骨、肋软骨与肋骨的连续关系。', [
        L('shaft', '肋骨体', '弯曲的骨性部分，从胸椎旁向胸前延伸，参与围成胸廓。'),
        L('costal-cartilage', '肋软骨', '肋骨前端连接的透明软骨，帮助胸廓保持一定弹性。'),
        L('costal-margin', '肋弓', '下位肋软骨形成的弧形下缘，是胸廓前下方的重要轮廓。'),
        L('sternocostal-junction', '胸肋连接', '肋软骨与胸骨相接的区域，不是肋骨直接贯入胸骨。'),
        L('spongy-bone', '肋骨松质骨', '局部切面中骨皮质内的骨小梁结构。')
      ])]
    },
    spine: {
      intro: '脊柱的整体弯曲由多个椎骨与椎间盘共同形成。单个椎骨的前部主要承重，后部围成椎孔并形成供肌肉韧带附着的突起。', source: source.spine,
      views: [V('脊柱与椎骨构造', 'spine', '结合侧面排列与单个椎骨上面观，分清椎体、椎孔以及向后的棘突。', [
        L('vertebral-body', '椎体', '位于椎骨前部，构成主要承重部分；相邻椎体之间多由椎间盘相隔。'),
        L('vertebral-foramen', '椎孔', '椎体与椎弓围成的孔，各椎孔上下相连构成椎管。'),
        L('spinous-process', '棘突', '从椎弓向后伸出的骨突，为肌肉与韧带提供附着。'),
        L('transverse-process', '横突', '由椎弓向两侧伸出的骨突，形态随脊柱节段而变化。'),
        L('nucleus-pulposus', '髓核', '位于椎间盘中央的较柔软部分，右上切面将其单独显露。'),
        L('annulus-fibrosus', '纤维环', '椎间盘周边呈层状排列的纤维软骨组织，包绕中央髓核。')
      ])]
    },
    pelvis: {
      intro: '骨盆由左右髋骨、骶骨和尾骨等组成。先找到髂嵴与骶骨，再区分髋臼这个关节窝与闭孔这个大开口。', source: source.pelvis,
      views: [V('骨盆的承重与关节标志', 'pelvis', '主图观察骨盆前面，右上切面观察骶髂连接；注意左右对称结构。', [
        L('iliac-crest', '髂嵴', '髂骨上缘的弧形骨嵴，是骨盆上方的重要轮廓。'),
        L('sacrum', '骶骨', '位于骨盆后方中央，由骶椎融合形成，与左右髋骨相接。'),
        L('acetabulum', '髋臼', '髋骨外侧的关节窝，与股骨头相接形成髋关节。'),
        L('obturator-foramen', '闭孔', '位于髋臼前下方的大开口，由耻骨与坐骨共同围成。'),
        L('pubic-symphysis', '耻骨联合', '左右耻骨在骨盆前方的连接，属于软骨性连接。'),
        L('sacroiliac-joint', '骶髂关节', '位于骶骨与髂骨之间，右上切面显示其关节与周围韧带关系。')
      ])]
    },
    radius: {
      intro: '桡骨位于解剖学姿势的拇指侧。近端小而圆，远端较宽；它围绕尺骨进行的相对运动参与前臂旋前和旋后。', source: source.upper,
      views: [V('桡骨的近端与远端', 'forearm', '左侧右前臂为掌心向前的前面观，桡骨在拇指侧；右侧切面显示腕部关系。', [
        L('head', '桡骨头', '位于近端，顶部与肱骨小头相接，周缘与尺骨桡切迹相接。'),
        L('shaft', '桡骨体', '连接近端与远端的长骨骨干，其内侧与骨间膜相连。'),
        L('distal-end', '桡骨远端切面', '远端较宽，主要通过相应关节面与近侧腕骨相联系。'),
        L('styloid-process', '桡骨茎突', '桡骨远端外侧的尖形突起，位于腕部拇指侧。')
      ])]
    },
    ulna: {
      intro: '尺骨位于解剖学姿势的小指侧。本图着重显示前臂骨干和远端腕部关系；尺骨头位于远端，不在肘部。', source: source.upper,
      views: [V('尺骨与腕部连接', 'forearm', '本图重点对照前臂骨干与腕部切面。尺骨在小指侧，尺骨头位于远端。', [
        L('shaft', '尺骨体', '前臂内侧较长的骨干，与桡骨之间通过骨间膜等结构联系。'),
        L('head', '尺骨头', '位于尺骨远端，与桡骨的尺切迹联系。'),
        L('distal-end', '尺骨远端切面', '切面中显示尺骨远端内部的骨小梁及其与周围结构的位置关系。'),
        L('articular-disc', '关节盘', '位于尺骨远端与腕骨之间的相关软组织结构，不属于尺骨本身。')
      ])]
    },
    femur: {
      intro: '本页聚焦股骨远端与膝关节。矢状切面可以看到骨内部与关节软骨，右侧前面观则便于对照股骨、髌骨和小腿骨的位置。', source: source.lower,
      views: [V('股骨远端的关节剖面', 'knee', '左侧切面前方在画面左；当前切面不强行为两侧髁或后方髁间窝逐一定位。', [
        L('femoral-condyle', '股骨髁区域', '远端膨大的关节区域，与胫骨及髌骨等形成膝部的关节联系。'),
        L('articular-cartilage', '关节软骨', '覆盖股骨相应关节面的软骨层，使关节面接触时较为平滑。'),
        L('spongy-bone', '股骨松质骨', '切面中呈网状的骨小梁，位于骨的内部。')
      ])]
    },
    patella: {
      intro: '髌骨包在股四头肌腱中。它的前面粗糙，后面具有与股骨相接的关节面；结合前面观和切面，可以理解两面的区别。', source: source.lower,
      views: [V('髌骨的前面与关节面', 'knee', '宽的一端为底，尖的一端为尖；后面的关节面朝向股骨。', [
        L('base', '髌骨底', '髌骨上方较宽的边缘，与股四头肌腱相连。'),
        L('apex', '髌骨尖', '髌骨下方的尖端，经髌韧带向胫骨粗隆传递拉力。'),
        L('anterior-surface', '髌骨前面', '朝向体表的粗糙表面，供腱性组织附着。'),
        L('articular-surface', '髌骨关节面', '位于后面，与股骨髌面相接，不与胫骨直接形成关节面。')
      ])]
    },
    tibia: {
      intro: '本页聚焦胫骨近端。胫骨上端以两髁承接股骨，下方的胫骨粗隆则连接髌韧带，关节面和肌腱附着区的任务不同。', source: source.lower,
      views: [V('胫骨近端与膝关节', 'knee', '观察切面中的胫骨平台、骨小梁和邻近半月板，再在前面观中寻找胫骨粗隆。', [
        L('tibial-plateau', '胫骨平台关节面', '胫骨近端上方承接股骨的关节区域，表面覆盖关节软骨。'),
        L('tibial-tuberosity', '胫骨粗隆', '位于近端前面的粗糙隆起，是髌韧带附着处。'),
        L('spongy-bone', '胫骨松质骨', '近端切面内的骨小梁，与外周致密的骨皮质相区别。'),
        L('meniscus', '半月板', '位于股骨与胫骨之间的纤维软骨结构，不是胫骨本身的一部分。')
      ])]
    },
    fibula: {
      intro: '本页聚焦腓骨近端。腓骨在小腿外侧，与胫骨相连；它的头部不与股骨直接构成膝关节的主要关节面。', source: source.lower,
      views: [V('腓骨近端与胫骨关系', 'knee', '在胫骨外侧寻找腓骨头，辨认其下方较窄的颈和向下延伸的骨干。', [
        L('head', '腓骨头', '位于腓骨上端的膨大部，靠近膝的外侧。'),
        L('neck', '腓骨颈', '位于腓骨头下方、向骨干过渡的较窄部位。'),
        L('shaft', '腓骨体', '向下延伸的细长骨干，为肌肉与骨间膜等提供附着位置。')
      ])]
    },

    heart: {
      intro: '先在四腔剖面中区分左右心，再分别进入四种瓣膜图。房室瓣与腱索、乳头肌相联系，半月瓣则没有这种连接方式。', source: source.heart,
      views: [
        V('四个心腔与室间隔', 'heart', '前方打开的教学剖面中，图左侧通常为人体右心，左心室的肌壁比右心室更厚。', [
          L('right-atrium', '右心房', '接收上、下腔静脉等回流的血，经右房室口流向右心室。'),
          L('right-ventricle', '右心室', '将血经肺动脉瓣泵入肺动脉干，开始肺循环。'),
          L('left-atrium', '左心房', '接收肺静脉带回的血，再经左房室口流向左心室。'),
          L('left-ventricle', '左心室', '肌壁较厚，经主动脉瓣将血泵入主动脉。'),
          L('interventricular-septum', '室间隔', '位于左右心室之间的隔壁，正常情况下阻隔两心室的直接交通。'),
          { ...L('tricuspid-valve', '三尖瓣', '位于右心房和右心室之间，可打开独立图观察瓣叶、腱索及乳头肌。'), targetView: 'tricuspid' },
          { ...L('mitral-valve', '二尖瓣', '位于左心房和左心室之间，可打开独立图观察两片瓣叶及支持结构。'), targetView: 'mitral' }
        ]),
        V('三尖瓣', 'heart-tricuspid', '三尖瓣位于右心房与右心室之间；观察瓣叶、腱索和乳头肌之间连续的连接。', [
          L('leaflets', '三片瓣叶', '三尖瓣通常有前瓣、后瓣与隔瓣；图中合并观察，不在未标方位的视角硬指定每片名称。'),
          L('chordae-tendineae', '腱索', '连接瓣叶与乳头肌的索状结构，帮助防止瓣叶在心室收缩时翻入心房。'),
          L('papillary-muscle', '乳头肌', '由右心室壁突向腔内的肌性结构，经腱索联系瓣叶。'),
          L('annulus', '瓣环', '围绕右房室口、支持瓣叶附着的纤维性结构。')
        ], 'tricuspid'),
        V('二尖瓣', 'heart-mitral', '二尖瓣位于左心房与左心室之间，主要有前、后两片瓣叶，亦称左房室瓣。', [
          L('leaflets', '两片瓣叶', '二尖瓣主要由前瓣叶与后瓣叶构成；图中突出两片瓣叶及其相接的边缘。'),
          L('chordae-tendineae', '腱索', '把瓣叶联系到左心室内的乳头肌，限制瓣叶向心房侧过度移位。'),
          L('papillary-muscle', '乳头肌', '位于左心室腔内的肌性突起，收缩时维持腱索的张力。'),
          L('annulus', '瓣环', '左房室口周围的纤维性支持结构，供瓣叶基部附着。'),
          L('ventricular-wall', '左心室壁', '切开后显露的心肌壁，乳头肌从心室壁向腔内突出。')
        ], 'mitral'),
        V('主动脉瓣', 'heart-aorticvalve', '主动脉瓣位于左心室流出道与主动脉之间。三片半月形瓣叶上方各有相应主动脉窦。', [
          L('semilunar-cusps', '三片半月瓣叶', '三片瓣叶共同参与关闭左心室的出口；此图没有方位标记，不给每片硬套冠瓣名称。'),
          L('aortic-sinus', '主动脉窦', '位于相应半月瓣叶上方、主动脉根部向外膨出的区域。'),
          L('coronary-ostium', '冠状动脉开口', '右、左冠状动脉通常分别开口于右、左主动脉窦。'),
          L('aortic-wall', '主动脉壁', '主动脉根部的血管壁，在图上可与薄的半月瓣叶相对照。')
        ], 'aorticvalve'),
        V('肺动脉瓣', 'heart-pulmonaryvalve', '肺动脉瓣位于右心室流出道与肺动脉干之间，由三片半月瓣叶构成，不连接腱索。', [
          L('semilunar-cusps', '三片半月瓣叶', '肺动脉瓣的三片瓣叶直接附着于出口周围，不通过腱索连接乳头肌。'),
          L('pulmonary-sinus', '肺动脉窦', '肺动脉根部在相应半月瓣叶上方的膨出区域。'),
          L('pulmonary-trunk', '肺动脉干', '从右心室发出的动脉干，越过肺动脉瓣后再分为左右肺动脉。'),
          L('right-ventricular-outflow', '右心室流出道', '位于肺动脉瓣下方，血液经此离开右心室。')
        ], 'pulmonaryvalve')
      ]
    },
    lungs: {
      intro: '肺的叶与裂属于大体结构，肺泡属于气体交换区的微小结构。将整体分叶、气道与肺泡放大图对照，注意不同观察尺度。', source: source.respiratory,
      views: [V('肺叶与气体交换区', 'lungs', '主图为前面观并部分显露气道，右侧为肺泡放大；肺门的内侧面没有在本图完整展示。', [
        L('right-oblique-fissure', '右肺斜裂', '右肺的主要叶间裂，将下叶与其余肺叶分开。'),
        L('horizontal-fissure', '水平裂', '通常只见于右肺，位于右肺上叶和中叶之间。'),
        L('left-oblique-fissure', '左肺斜裂', '左肺上叶与下叶之间的主要叶间裂。'),
        L('cardiac-notch', '心切迹', '左肺前缘的凹缺，与心在左侧的突出位置相邻。'),
        L('main-bronchi', '主支气管', '由气管分出的左右主要气道，进入肺后继续分支。'),
        L('alveoli', '肺泡', '位于呼吸区的微小气囊，与周围毛细血管共同完成气体交换。')
      ])]
    },
    trachea: {
      intro: '气管用软骨维持开放，后方膜壁邻近食管。向下追踪至隆嵴，可以看到空气通路在这里分为左右两条主支气管。', source: source.respiratory,
      views: [V('气管分叉与管壁', 'trachea', '结合气管整体和横断面，分清前外侧的软骨支撑与后方的膜壁。', [
        L('cartilage', '气管软骨', '大多呈后方不闭合的C形，支持气管前壁和侧壁。'),
        L('membranous-wall', '膜壁', '位于气管后方软骨缺口处，含平滑肌等组织，后面邻近食管。'),
        L('carina', '气管隆嵴', '位于气管分叉处腔内的嵴，是左右主支气管之间的分界标志。'),
        L('right-main-bronchus', '右主支气管', '位于人体右侧，正面图中在画面左方。'),
        L('left-main-bronchus', '左主支气管', '位于人体左侧，正面图中在画面右方。'),
        L('cartilage-cross-section', 'C形软骨切面', '横断图中可见气管软骨在后方不闭合，缺口处由膜壁等组织补足。')
      ])]
    },
    liver: {
      intro: '肝的不同表面显示不同标志。主图显露肝门及邻近肝叶，右下放大图有助于区分肝门静脉、肝动脉和胆道。', source: source.hepatobiliary,
      views: [V('肝叶与肝门', 'liver', '主图观察肝的脏面，右上对照前面外形；肝门静脉与肝静脉是不同的血管通路。', [
        L('right-lobe', '肝右叶', '大体形态上较大的右侧部分，主要位于人体右上腹。'),
        L('left-lobe', '肝左叶', '向人体左侧延伸、通常较薄的部分。'),
        L('caudate-lobe', '尾状叶', '位于肝脏面、肝门上方的一小部分，邻近下腔静脉。'),
        L('porta-hepatis', '肝门', '位于肝脏面，肝门静脉、肝动脉分支及肝管等在此出入。'),
        L('portal-vein', '肝门静脉', '将消化道等处回流的血送入肝；放大图中用蓝紫色表示。'),
        L('hepatic-artery', '肝动脉', '向肝组织提供动脉血的通路，放大图中用红色表示。')
      ])]
    },
    gallbladder: {
      intro: '胆囊分为底、体、颈，颈部续为胆囊管。胆囊管与肝总管汇合后才称胆总管，辨清这个连接比背诵外形更重要。', source: source.hepatobiliary,
      views: [V('胆囊与肝外胆道', 'gallbladder', '从胆囊底沿体、颈追踪到胆囊管，再找到与肝总管汇合的位置。', [
        L('fundus', '胆囊底', '胆囊较圆钝的盲端，通常朝向肝下缘附近。'),
        L('body', '胆囊体', '位于底与颈之间，是胆囊的主要容纳部分。'),
        L('neck', '胆囊颈', '胆囊向胆囊管过渡的较窄部分。'),
        L('cystic-duct', '胆囊管', '连接胆囊颈与肝外胆道，使胆汁可进出胆囊。'),
        L('common-hepatic-duct', '肝总管', '左右肝管汇合后的管道，在与胆囊管汇合前称肝总管。'),
        L('common-bile-duct', '胆总管', '由肝总管与胆囊管汇合形成，向十二指肠输送胆汁。')
      ])]
    },
    stomach: {
      intro: '胃是可以扩张、混合内容物的肌性囊。局部打开前壁后，可以同时对照外部的贲门、幽门与内部黏膜皱襞。', source: source.stomach,
      views: [V('胃的分部与黏膜皱襞', 'stomach', '上接食管的入口是贲门，通向十二指肠的出口是幽门；注意胃底并不是胃最下端。', [
        L('cardia', '贲门', '食管与胃连接的入口区域。'),
        L('fundus', '胃底', '位于贲门左上方的穹隆部，名称中的“底”不表示最下方。'),
        L('body', '胃体', '胃底与幽门部之间的主要部分。'),
        L('pylorus', '幽门', '胃通向十二指肠的出口，附近环形肌增厚形成幽门括约肌。'),
        L('greater-curvature', '胃大弯', '胃外侧较长、向外凸出的弧形边缘。'),
        L('rugae', '胃黏膜皱襞', '胃内表面的皱襞，随胃扩张可变平，不是肠绒毛。')
      ])]
    },
    pancreas: {
      intro: '胰从靠近十二指肠的头部向左延伸到尾部。观察主胰管沿胰体走向胰头，有助于理解胰液怎样进入十二指肠。', source: source.hepatobiliary,
      views: [V('胰的分部与主胰管', 'pancreas', '胰头位于十二指肠弯内，胰尾朝脾方向延伸；右下为外分泌组织放大图。', [
        L('head', '胰头', '较宽大的右端，位于十二指肠的C形弯内。'),
        L('body', '胰体', '从颈部向左横向延伸的主要部分，位于胃的后方。'),
        L('tail', '胰尾', '向左延伸至脾附近的较细末端。'),
        L('main-pancreatic-duct', '主胰管', '沿胰内部走行、收集外分泌分泌物并向十二指肠输送的管道。'),
        L('duodenum', '十二指肠', '围绕胰头的消化管部分，胰液经导管开口送入其腔内。'),
        L('exocrine-tissue', '外分泌腺泡组织', '右下放大图显示小叶、腺泡和导管的组织关系；不是按宏观比例绘制。')
      ])]
    },
    spleen: {
      intro: '脾位于左上腹，邻近胃、膈与胰尾。它是淋巴器官，主要过滤血液；局部观察时应区分凸向膈的一面和有脾门的一面。', source: source.spleen,
      views: [V('脾的表面与血管', 'spleen', '从脏面寻找脾门，区分脾动脉和脾静脉；右侧对照膈面与组织放大图。', [
        L('diaphragmatic-surface', '膈面', '朝向膈的较光滑凸面，邻近左侧下部肋骨。'),
        L('visceral-surface', '脏面', '朝向腹腔内其他脏器的一面，有脾门及邻近器官形成的压迹。'),
        L('hilum', '脾门', '位于脏面的出入区域，脾血管等经此进入或离开脾。'),
        L('splenic-artery', '脾动脉', '经分支把血液送入脾，常沿胰上缘附近向脾走行。'),
        L('splenic-vein', '脾静脉', '收集脾的静脉血，参与形成肝门静脉通路。'),
        L('white-pulp', '白髓', '脾内围绕动脉分布的淋巴组织，在右下组织放大图中表示为较浅色结节。')
      ])]
    },
    smallintestine: {
      intro: '小肠依次分为十二指肠、空肠和回肠。整体肠袢、肉眼可见的环形皱襞与微小的绒毛属于不同观察尺度。', source: source.intestines,
      views: [V('小肠分部与吸收表面', 'smallintestine', '沿近端至远端识别三部分；放大图中的皱襞与绒毛共同增加黏膜表面积。', [
        L('duodenum', '十二指肠', '小肠最初一段，接胃幽门，弯曲并与胰头关系密切。'),
        L('jejunum', '空肠', '位于十二指肠与回肠之间，肠袢常分布在腹部左上方等区域。'),
        L('ileum', '回肠', '小肠远端部分，最后与盲肠在回盲部相连。'),
        L('circular-folds', '环形皱襞', '黏膜与黏膜下层形成的较大皱襞，不等同于单个绒毛。'),
        L('villi', '小肠绒毛', '从黏膜表面伸出的微小突起，内部有毛细血管和淋巴毛细管。'),
        L('mesentery', '肠系膜', '把空回肠联系到腹后壁的腹膜褶，其中有血管、神经和淋巴通路。')
      ])]
    },
    colon: {
      intro: '结肠是大肠的一部分，依次为升、横、降、乙状结肠。结肠袋与结肠带是辨认其外形的重要标志，盲肠和直肠需另行区分。', source: source.intestines,
      views: [V('结肠的走行与外形', 'colon', '按人体自身的右、左方向追踪走行：升结肠在右侧，降结肠在左侧。', [
        L('ascending-colon', '升结肠', '由盲肠向上走行至右结肠曲，位于人体腹部右侧。'),
        L('transverse-colon', '横结肠', '从右结肠曲横向延至左结肠曲，是结肠的中间横行部分。'),
        L('descending-colon', '降结肠', '从左结肠曲向下走行，位于人体腹部左侧。'),
        L('sigmoid-colon', '乙状结肠', '降结肠与直肠之间较活动的弯曲部分，常进入盆腔。'),
        L('haustra', '结肠袋', '结肠壁上连续的袋状膨出，使外形不同于较平滑的小肠。'),
        L('teniae-coli', '结肠带', '结肠表面纵行排列的三条平滑肌增厚带。')
      ])]
    },
    kidneys: {
      intro: '肾的冠状切面能显示由外向内的皮质、髓质及尿液集合通路。顺着乳头、小盏和肾盂，可以把组织结构与尿液流向联系起来。', source: source.kidney,
      views: [V('肾的冠状剖面', 'kidneys', '外侧是皮质，内侧可见锥体及集合系统；肾门是内侧血管、神经和输尿通路出入的区域。', [
        L('cortex', '肾皮质', '位于肾的外层，并有部分组织伸入锥体之间形成肾柱。'),
        L('medulla', '肾髓质与肾锥体', '位于皮质深部，切面上可见多个锥形的肾锥体。'),
        L('papilla', '肾乳头', '肾锥体朝向集合系统的尖端，尿液从这里流入肾小盏。'),
        L('minor-calyx', '肾小盏', '包绕肾乳头、接收尿液的杯状结构，随后汇向更大的集合通路。'),
        L('renal-pelvis', '肾盂', '由肾盏逐级汇集形成的漏斗状结构，向下续为输尿管。'),
        L('hilum', '肾门', '肾内侧的出入口，肾血管、肾盂、神经和淋巴管等经此通过。')
      ])]
    },
    ureters: {
      intro: '输尿管连接肾盂与膀胱，尿液依靠管壁蠕动等机制向下输送。观察完整通路及进入膀胱的斜行段，避免与尿道混淆。', source: source.urinary,
      views: [V('输尿管的连续通路', 'ureters', '由肾盂向下追踪腹段和盆段，最后观察斜行穿过膀胱壁的部分。', [
        L('pelviureteric-junction', '肾盂输尿管连接处', '肾盂逐渐变窄并延续为输尿管的位置。'),
        L('abdominal-part', '腹段', '从肾附近沿腹后壁向骨盆方向下行的部分。'),
        L('pelvic-part', '盆段', '进入盆腔后沿盆壁走行、随后转向膀胱的部分。'),
        L('intramural-part', '膀胱壁内段', '斜行穿过膀胱壁的短段，帮助限制尿液从膀胱逆流。'),
        L('ureteric-orifice', '输尿管口', '输尿管在膀胱内面的开口，与尿道内口的位置不同。')
      ])]
    },
    bladder: {
      intro: '打开膀胱后，可看到黏膜皱襞、三角区及管道开口。右侧放大图进一步展示尿路上皮和其深部的组织。', source: source.urinary,
      views: [V('膀胱剖面与三角区', 'bladder', '两输尿管口与尿道内口围成膀胱三角；放大图用于观察组织层次，不代表宏观厚度。', [
        L('detrusor', '膀胱壁与逼尿肌', '膀胱壁的平滑肌层可在排尿时收缩，帮助把尿液送入尿道。'),
        L('rugae', '黏膜皱襞', '空虚膀胱内表面的多条皱襞，随充盈可逐渐展开。'),
        L('neck', '膀胱颈', '位于下方，向尿道过渡的区域。'),
        L('trigone', '膀胱三角', '位于底的内面，由两输尿管口和尿道内口三个点围成。'),
        L('ureteric-orifice', '输尿管口', '左右输尿管开入膀胱的入口，位于三角区上方两角。'),
        L('urothelium', '尿路上皮', '覆盖膀胱腔面、能适应扩张的上皮，右侧组织图显示其层次。')
      ])]
    },
    thyroid: {
      intro: '甲状腺大体上可见左右叶及峡部；显微层面由大量滤泡构成。滤泡与其中的胶质需要在单独放大图中观察。', source: source.thyroid,
      views: [V('甲状腺与滤泡放大', 'thyroid', '大体图用于看位置与分叶，滤泡图用于看组织结构；两者不按同一比例绘制。', [
        L('right-lobe', '甲状腺右叶', '位于人体右侧、喉和气管侧方的腺体部分。'),
        L('left-lobe', '甲状腺左叶', '位于人体左侧，与右叶经峡部相连。'),
        L('isthmus', '甲状腺峡', '连接两叶、横跨气管前方的较窄部分。'),
        L('follicular-epithelium', '滤泡上皮', '围成滤泡的细胞层，包绕中央含胶质的滤泡腔。'),
        L('colloid', '胶质', '位于滤泡腔内、富含甲状腺球蛋白的物质，与甲状腺激素的合成和储存有关。')
      ])]
    }
  };

  // 百分比坐标按最终 v4 图板逐张目视核对；共享骨板仍各自展示所选骨的标志。
  const points = {
    skull: { main: {
      'zygomatic-arch': [76.7, 53.9], 'infraorbital-foramen': [14, 53.4],
      'mental-foramen': [14.6, 79.4], 'external-acoustic-meatus': [66.1, 54.7],
      'mastoid-process': [63.7, 61.7], 'frontal-bone': [22.1, 26.2]
    } },
    clavicle: { main: { 'sternal-end': [63.5, 14], 'acromial-end': [23.5, 11.7], shaft: [45.6, 13.4] } },
    scapula: { main: {
      acromion: [17.3, 17], 'coracoid-process': [40.7, 25.8], 'glenoid-cavity': [90.7, 44.8],
      'subscapular-fossa': [49.6, 58.7], 'inferior-angle': [51, 88]
    } },
    humerus: { main: {
      head: [23, 34], 'surgical-neck': [16, 57], 'greater-tubercle': [11, 37],
      shaft: [11, 79], 'spongy-bone': [77.9, 46]
    } },
    sternum: { main: {
      'jugular-notch': [31, 11.7], manubrium: [31, 19.4], 'sternal-angle': [31, 25.7],
      body: [31, 40.2], 'xiphoid-process': [30.9, 57.6]
    } },
    ribs: { main: {
      shaft: [52.9, 42.7], 'costal-cartilage': [41.9, 39.8], 'costal-margin': [15.3, 73.1],
      'sternocostal-junction': [74.7, 31.3], 'spongy-bone': [91.5, 65]
    } },
    spine: { main: {
      'vertebral-body': [36.5, 73.2], 'vertebral-foramen': [36.7, 49.2], 'spinous-process': [37.8, 15.7],
      'transverse-process': [62.1, 44.4], 'nucleus-pulposus': [77.2, 25.8], 'annulus-fibrosus': [73, 25]
    } },
    pelvis: { main: {
      'iliac-crest': [14.2, 15.3], sacrum: [33.8, 37.8], acetabulum: [56.8, 60.1],
      'obturator-foramen': [46.5, 73], 'pubic-symphysis': [33.6, 69.2], 'sacroiliac-joint': [84.1, 26.1]
    } },
    radius: { main: { head: [29.1, 15.6], shaft: [27.3, 43.7], 'distal-end': [69.1, 39.9], 'styloid-process': [25.5, 62.5] } },
    ulna: { main: { shaft: [34.7, 43.7], head: [35.1, 61.3], 'distal-end': [88, 36.6], 'articular-disc': [88.1, 47] } },
    femur: { main: { 'femoral-condyle': [39, 34], 'articular-cartilage': [24.2, 35], 'spongy-bone': [39.4, 23.9] } },
    patella: { main: { base: [80, 33.1], apex: [80.1, 48.3], 'anterior-surface': [80.2, 41.6], 'articular-surface': [20.5, 29.8] } },
    tibia: { main: { 'tibial-plateau': [29, 53], 'tibial-tuberosity': [80.7, 72], 'spongy-bone': [36.6, 74.1], meniscus: [30.7, 49.2] } },
    fibula: { main: { head: [66.2, 65], neck: [66.6, 71.9], shaft: [66.7, 83] } },
    heart: {
      main: {
        'right-atrium': [20, 35], 'right-ventricle': [23, 68], 'left-atrium': [54, 35], 'left-ventricle': [51, 70],
        'interventricular-septum': [39, 71], 'tricuspid-valve': [20, 47], 'mitral-valve': [50, 45]
      },
      tricuspid: { leaflets: [37, 31], 'chordae-tendineae': [22, 51], 'papillary-muscle': [18, 71], annulus: [32, 20] },
      mitral: { leaflets: [35, 35], 'chordae-tendineae': [43.6, 54], 'papillary-muscle': [44, 73], annulus: [35, 21], 'ventricular-wall': [11, 63] },
      aorticvalve: { 'semilunar-cusps': [36, 47], 'aortic-sinus': [25, 22], 'coronary-ostium': [13, 32], 'aortic-wall': [46, 9] },
      pulmonaryvalve: { 'semilunar-cusps': [36, 46], 'pulmonary-sinus': [28, 27], 'pulmonary-trunk': [86, 22], 'right-ventricular-outflow': [85, 78] }
    },
    lungs: { main: {
      'right-oblique-fissure': [12, 62], 'horizontal-fissure': [15, 44], 'left-oblique-fissure': [55, 62],
      'cardiac-notch': [37, 55], 'main-bronchi': [33, 34], alveoli: [83, 50]
    } },
    trachea: { main: {
      cartilage: [29, 38], 'membranous-wall': [76, 19], carina: [29, 63],
      'right-main-bronchus': [16, 75], 'left-main-bronchus': [44, 75], 'cartilage-cross-section': [58, 40]
    } },
    liver: { main: {
      'right-lobe': [21, 37], 'left-lobe': [55, 40], 'caudate-lobe': [39, 36],
      'porta-hepatis': [35, 47], 'portal-vein': [78, 58], 'hepatic-artery': [88, 65]
    } },
    gallbladder: { main: {
      fundus: [12, 64], body: [18, 48], neck: [32, 23], 'cystic-duct': [41, 23],
      'common-hepatic-duct': [47, 18], 'common-bile-duct': [50, 44]
    } },
    stomach: { main: { cardia: [39, 27], fundus: [21, 15], body: [25, 51], pylorus: [61, 70], 'greater-curvature': [24, 85], rugae: [80, 44] } },
    pancreas: { main: { head: [23, 45], body: [42, 28], tail: [70, 20], 'main-pancreatic-duct': [40, 34], duodenum: [9, 54], 'exocrine-tissue': [86, 72] } },
    spleen: { main: {
      'diaphragmatic-surface': [80, 24], 'visceral-surface': [43, 62], hilum: [30, 49],
      'splenic-artery': [18, 41], 'splenic-vein': [18, 49], 'white-pulp': [89, 76]
    } },
    smallintestine: { main: { duodenum: [15, 20], jejunum: [45, 28], ileum: [24, 72], 'circular-folds': [74, 20], villi: [75, 59], mesentery: [31, 45] } },
    colon: { main: {
      'ascending-colon': [9, 35], 'transverse-colon': [30, 16], 'descending-colon': [55, 43],
      'sigmoid-colon': [42, 66], haustra: [70, 53], 'teniae-coli': [72, 27]
    } },
    kidneys: { main: { cortex: [17, 18], medulla: [21, 33], papilla: [26, 35], 'minor-calyx': [30, 36], 'renal-pelvis': [38, 53], hilum: [45, 46] } },
    ureters: { main: { 'pelviureteric-junction': [17, 35], 'abdominal-part': [16, 53], 'pelvic-part': [18, 72], 'intramural-part': [81, 62], 'ureteric-orifice': [78, 73] } },
    bladder: { main: { detrusor: [14, 22], rugae: [31, 32], neck: [33, 76], trigone: [33, 61], 'ureteric-orifice': [19, 51], urothelium: [80, 29] } },
    thyroid: { main: { 'right-lobe': [16, 49], 'left-lobe': [47, 49], isthmus: [29, 62], 'follicular-epithelium': [63, 43], colloid: [75, 47] } }
  };

  for (const [id, detail] of Object.entries(window.ATLAS_DETAILS)) {
    for (const view of detail.views) {
      for (const landmark of view.landmarks) {
        const point = points[id][view.id][landmark.id];
        if (!point) throw new Error('Missing atlas detail coordinates: ' + id + '/' + view.id + '/' + landmark.id);
        [landmark.x, landmark.y] = point;
      }
    }
  }
})();
