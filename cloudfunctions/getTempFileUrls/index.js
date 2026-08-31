const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const BATCH_SIZE = 50;

exports.main = async (event) => {
  const { fileList } = event;
  if (!fileList || fileList.length === 0) {
    return { fileList: [] };
  }
  const results = [];
  const errors = [];
  // cloud.getTempFileURL 单次最多转换 50 个文件，超出会整批报错，因此分批处理
  for (let i = 0; i < fileList.length; i += BATCH_SIZE) {
    const batch = fileList.slice(i, i + BATCH_SIZE);
    try {
      const res = await cloud.getTempFileURL({ fileList: batch });
      results.push(...(res.fileList || []));
    } catch (err) {
      console.error('getTempFileUrls batch error:', i, err);
      errors.push({ offset: i, errMsg: err.errMsg || String(err) });
    }
  }
  return { fileList: results, errors };
};
