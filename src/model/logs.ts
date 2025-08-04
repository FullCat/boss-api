import mongoose from 'mongoose';

const LogSchema = new mongoose.Schema({
  user: String,
  createTime: String,
});

const Config = mongoose.model('logs', LogSchema);

export default Config;
