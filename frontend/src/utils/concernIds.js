const firstNonEmpty = (...values) => values.find(
  (value) => value !== null && value !== undefined && String(value).trim() !== ''
)

export const getConcernBackendId = (concern) => firstNonEmpty(
  concern?.id,
  concern?.concern_id
)

export const getConcernPublicId = (concern) => firstNonEmpty(
  concern?.public_id,
  concern?.reference_code,
  concern?.tag
)
