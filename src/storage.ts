let storage = localStorage

export const getStorage = () => storage

export const startPractice = () => {
  sessionStorage.clear()
  storage = sessionStorage
}

export const endPractice = () => {
  storage = localStorage
}
