export const errorHandler = (error: any) => {
  let errorMsg = ''
  if (error instanceof TypeError) {
    // 处理类型错误
    errorMsg = `类型错误: ${error}`
  } else if (error instanceof RangeError) {
    // 处理范围错误
    errorMsg = `范围错误: ${error}`
  } else {
    // 处理其他类型的错误
    errorMsg = `未知错误: ${error}`
  }
  return JSON.stringify(errorMsg);
};