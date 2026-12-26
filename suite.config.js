/* 송쌤과학 랩스테이션 — 주소와 보내기 길 */
window.SUITE = {
  version: '1.0.0',
  /* 껍데기가 놓이는 폴더(웹판 저장소 이름과 같다) */
  dir: 'lab-station',
  /* 도구 id → 저장소(폴더) 이름. 저장소 이름은 바꾸지 않는다. */
  dirs: {
    image: 'image-editor', pdf: 'pdf-editor', audio: 'audio-studio', mic: 'record-lab',
    video: 'moacut', gif: 'gif-studio', voice: 'voice-studio', prompt: 'Virtual-Lab-Creation'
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
