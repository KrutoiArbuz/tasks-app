export type FsValue =
  | { stringValue: string }
  | { integerValue: string }
  | { booleanValue: boolean }
  | { timestampValue: string }
  | { nullValue: null }
  | { arrayValue: { values?: FsValue[] } }
  | { mapValue: { fields?: FsFields } };

export type FsFields = Record<string, FsValue>;

export interface FirestoreDocument {
  name: string;
  fields: FsFields;
  createTime: string;
  updateTime: string;
}

export interface FirestoreGetResponse {
  fields: FsFields;
}

export interface FirestoreQueryResult {
  document?: FirestoreDocument;
  skippedResults?: number;
}
