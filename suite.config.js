/* 송쌤과학 티처스테이션 — 주소와 보내기 길 */
window.SUITE = {
  name: '송쌤과학 티처스테이션',
  tagline: '학교 일을 돕는 도구와 수업 자료를 만드는 도구를 한 곳에서',
  /* 홈의 두 칸과 왼쪽 레일, 메뉴가 이 차례를 따른다. alt 면 숫자 단축키를 Alt(⌥)와 함께 누른다 */
  groups: [
    { id: 'school', name: '학교 도우미', text: '수업 · 평가 · 기록 · 실험실 제작', tools: ['class', 'essay', 'sgb', 'score', 'prompt'], alt: true },
    { id: 'make', name: '자료 만들기', text: '사진 · PDF · 소리 · 영상 · 목소리', tools: ['image', 'pdf', 'audio', 'mic', 'video', 'gif', 'voice'] }
  ],

  version: '',           /* shell.js 가 아래 news 의 맨 앞에서 채운다. package.json 의 version 도 같아야 한다(build.mjs 가 본다) */
  /* 「달라진 점」: 맨 앞이 지금 버전. 버전마다 네 줄까지, 한 줄 40자 안쪽, 해요체 */
  news: [
    { v: '1.1.3', d: '2026-12-31', t: '글씨 크기와 줄을 가지런히 맞췄어요', items: [
      ['바뀜', '랩 이름과 설명 글씨 크기를 모두 같게 했어요'],
      ['바뀜', '「최근 작업」 아이콘과 제목 크기를 맞췄어요']] },
    { v: '1.1.2', d: '2026-12-31', t: '프롬프트랩이 「학교 도우미」로 옮겨 왔어요', items: [
      ['바뀜', '프롬프트랩이 「학교 도우미」의 다섯째로 왔어요'],
      ['바뀜', '프롬프트랩 숫자 단축키가 Alt(⌥)+5로 바뀌었어요'],
      ['바뀜', '「이어서 보내기」를 두 칸 아래로 옮겼어요']] },

    { v: '1.1.1', d: '2026-12-26', t: '글씨를 읽기 편하게 띄웠어요', items: [
      ['바뀜', '글자 사이와 줄 사이를 넓혔어요'],
      ['바뀜', '「이어서 보내기」를 왼쪽 칸으로 옮겼어요'],
] },
    { v: '1.1.0', d: '2026-12-26', t: '이름이 「티처스테이션」으로 바뀌었어요', items: [
      ['새로', '교실 · 서논술 · 생기부 · 배점 도구가 들어왔어요'],
      ['바뀜', '「학교 도우미」와 「자료 만들기」로 나눴어요'],

      ['고침', '「최근 작업」에 빈 작업이 쌓이지 않아요']] },
    { v: '1.0.0', d: '2026-12-26', t: '자료 만들기 도구 여덟 가지를 한 곳에', items: [
      ['새로', '파일을 놓으면 맞는 도구를 골라 줘요'],
      ['새로', '만든 것을 다른 도구로 바로 보내요'],

      ['새로', '도구 세 개까지 열어 두고 오가며 써요']] }
  ],
  /* 껍데기가 놓이는 폴더(웹판 저장소 이름과 같다) */
  dir: 'lab-station',
  /* 도구 id → 저장소(폴더) 이름. 저장소 이름은 바꾸지 않는다. */
  dirs: {
    image: 'image-editor', pdf: 'pdf-editor', audio: 'audio-studio', mic: 'record-lab',
    video: 'moacut', gif: 'gif-studio', voice: 'voice-studio', prompt: 'Virtual-Lab-Creation',
    class: 'Classroom-Helper', essay: 'Development-of-descriptive-assessment', sgb: 'sgb-prompt', score: 'Score-distribution-calculation'
  },
  /* 살려 두는 도구 틀 수(메모리) */
  keepAlive: 3,
  /* 홈에 파일을 놓았을 때 권하는 길 — 통합설계 (가)-1 */
  suggest: {
    image1: [['image', 'open', '포토랩에서 고치기']],
    imageN: [['image', 'open', '포토랩에서 고치기'], ['pdf', 'images-to-pdf', 'PDF랩에서 PDF로 묶기'], ['gif', 'frames', '모션랩에서 GIF로 만들기']],
    pdf: [['pdf', 'open', 'PDF랩에서 열기']],
    audio: [['audio', 'open', '사운드랩에서 열기']],
    video: [['video', 'open', '비디오랩에서 편집하기'], ['gif', 'clip-to-gif', '모션랩에서 GIF로 만들기'], ['audio', 'extract-audio', '사운드랩에서 소리만 뽑기']],
    text: [['voice', 'open', '보이스랩에서 목소리로 읽기']],
    mixed: [['video', 'open', '비디오랩에 모두 넣기']]
  },
  /* 「이어서 보내기」 길잡이: [보내는 도구, 무엇, 받는 도구, 어떻게, 안내 글] */
  sends: [
    ['mic', '녹음', 'video', '영상에 넣기', '레코드랩에서 녹음한 뒤 「보내기」를 누르면 비디오랩 소리 줄에 놓여요.'],
    ['voice', '목소리', 'video', '영상에 넣기', '보이스랩에서 목소리를 만든 뒤 「보내기」를 누르면 비디오랩 소리 줄에 놓여요.'],
    ['gif', 'GIF', 'image', '사진으로 다듬기', '모션랩에서 장면을 고른 뒤 「보내기」를 누르면 포토랩에서 열려요.'],
    ['image', '사진 여러 장', 'pdf', 'PDF로 묶기', '포토랩에서 사진을 고른 뒤 「보내기」를 누르면 PDF랩에 담겨요.']
  ],

};
