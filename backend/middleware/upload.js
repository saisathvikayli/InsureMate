import multer from "multer";

// keep the pdf in memory, we only need the text from it
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10mb
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("only pdf files are allowed"));
    }
  },
});

export default upload;