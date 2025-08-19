import {
  helloArrayStr,
  helloError,
  helloNum,
  helloObj,
  helloStr,
  helloVoid,
} from '../utils/samples';
export { helloArrayStr, helloError, helloNum, helloObj, helloStr, helloVoid };

export const helloWorld2 = () => {
  alert('Hello from Photoshop');
};

export function placeImage(filePath: string) {
  if (app.documents.length === 0) {
    return;
  }

  const doc = app.activeDocument;
  const imageFile = new File(filePath);

  if (!imageFile.exists) {
    return;
  }
}
