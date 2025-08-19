import {
  helloArrayStr,
  helloError,
  helloNum,
  helloObj,
  helloStr,
  helloVoid,
} from '../utils/samples';
export { helloArrayStr, helloError, helloNum, helloObj, helloStr, helloVoid };

export const helloWorld = (filePath: string) => {
  alert(filePath + '11');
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
  const placed = doc.placedItems.add();
  placed.file = imageFile;
  placed.embed();
  placed.position = [0, 0];
}

export function openFolder(folderPath: string) {
  const folder = new Folder(folderPath);
  if (!folder.exists) {
    return;
  }
  const flag = folder.execute();
}
