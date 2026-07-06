// backend/src/utils/logger.js
// Structured JSON logger — centralizes the repeated pattern of
// console.[log|warn|error]('[TAG]', JSON.stringify({ timestamp, ...data }))

function formatEntry(tag, data) {
  return `[${tag}] ${JSON.stringify({ timestamp: new Date().toISOString(), ...data })}`
}

export function logInfo(tag, data) {
  console.log(formatEntry(tag, data))
}

export function logWarn(tag, data) {
  console.warn(formatEntry(tag, data))
}

export function logError(tag, data) {
  console.error(formatEntry(tag, data))
}
