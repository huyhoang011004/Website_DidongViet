import { createReviewUploadOptions } from './review-upload.config';

describe('review-upload.config [Security Spec-locked]', () => {
  it('chặn file .html và .svg giả mạo MIME image/png', async () => {
    const options = createReviewUploadOptions();
    const filter = options.fileFilter!;

    for (const filename of ['xss.html', 'xss.svg']) {
      await new Promise<void>((resolve) => {
        filter(
          {} as never,
          {
            fieldname: 'reviewImages',
            originalname: filename,
            mimetype: 'image/png',
          } as Express.Multer.File,
          (err, acceptFile) => {
            expect(err).toBeTruthy();
            expect(acceptFile).toBe(false);
            resolve();
          },
        );
      });
    }
  });

  it('chặn file .html giả mạo MIME video/mp4 ở reviewVideo', async () => {
    const options = createReviewUploadOptions();
    const filter = options.fileFilter!;

    await new Promise<void>((resolve) => {
      filter(
        {} as never,
        {
          fieldname: 'reviewVideo',
          originalname: 'payload.html',
          mimetype: 'video/mp4',
        } as Express.Multer.File,
        (err, acceptFile) => {
          expect(err).toBeTruthy();
          expect(acceptFile).toBe(false);
          resolve();
        },
      );
    });
  });
});
