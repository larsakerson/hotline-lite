exports.handler = async function (context, event, callback) {
  !!context.DEBUG || context.DEBUG == '0' ? console.log = console.warn = () => {} : '';
  
  console.log('/recordingStatusCallback ' + event.RecordingUrl);
  const { langMap, formatE164 } = require(Runtime.getAssets()['/language.js'].path);
  const { notify, prepareAttachment } = require(Runtime.getAssets()['/notify.js'].path);

  const recordingStartTime = new Date(event.RecordingStartTime);
  // Colons are not filesystem/Dropbox-safe, so strip them out of the ISO timestamp.
  const timestamp = recordingStartTime.toISOString().replace(/:/g, '-');
  const attachment_filename = timestamp + '_' + event.callerFrom + '.mp3';
  const recording_url = event.RecordingUrl + '.mp3';
  const languageName = langMap[event.language] ? langMap[event.language].name : event.language;
  const text = 'New voice memo in ' + languageName + ' from ' + formatE164(event.callerFrom);
  try {
    const attachment_path = await prepareAttachment(context, recording_url, attachment_filename);
    await notify(context, text, attachment_path);
  } catch (e) {
    // The recording is deleted an hour after the call, so this note may be the
    // only sign the caller left a message.
    console.error('Could not forward voice memo: ' + (e.message || e));
    await notify(context, text + '\n\nThe recording could not be forwarded. Please call back.');
  }
  
  return callback(null, 'OK');
}
