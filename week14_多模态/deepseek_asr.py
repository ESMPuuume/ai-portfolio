"""复现 W14 DeepSeek 语音验证。默认离线，只有 --send 才发起一次真实请求。"""
import argparse
import getpass
import hashlib
import http.client
import io
import json
from pathlib import Path
import re
import secrets
import ssl
import sys
import wave

HOST = 'api.deepseek.com'
ENDPOINT = '/v1/tools/asr'
SOURCE = Path(__file__).resolve().parents[1] / 'data' / 'student_speech.mp3'
MP3_SHA = '020b24d3d5d5625a529713b853efed502e8246c538b84515cabcf14d6443f47e'
WAV_SHA = '5a5bc80ca9b3c2a46e691bf7fc1d67174f2af69ddc0f001abe83d28eb5903133'
CODES = {
    400:'服务端没有接受音频格式或请求。请保留原始 WAV，并核对接口。',
    401:'密钥未通过验证。请检查是否有效，或改选另一个本机来源。',
    402:'余额不足。先查看账户，不必反复点击。',
    403:'当前账号没有此接口的访问权限，或服务拒绝访问。',
    404:'接口未找到。请核实官方当前接口，先不要重复尝试。',
    408:'上传超时，请检查网络和控制台用量。',
    413:'服务端报告音频过大。请核对文件。',
    429:'请求受限，请稍后再试。',
    503:'服务繁忙，请稍后再试。',
    504:'识别超时。请先查看控制台用量，再决定是否重试。'
}
class Problem(Exception):
    """只用预先写好的提示，不展示异常原文、密钥或服务端错误正文。"""


def prepare():
    try:
        import miniaudio
    except ImportError:
        raise Problem('缺少依赖，请先按实测说明安装 miniaudio==1.71。') from None
    mp3 = SOURCE.read_bytes()
    if hashlib.sha256(mp3).hexdigest() != MP3_SHA:
        raise Problem('这份文件与课堂合成朗读不符，不会上传。')
    pcm = miniaudio.decode(mp3, nchannels=1, sample_rate=16000)
    buff = io.BytesIO()
    with wave.open(buff, 'wb') as wav:
        wav.setparams((1, 2, 16000, 0, 'NONE', 'not compressed'))
        wav.writeframes(pcm.samples.tobytes())
    data = buff.getvalue()
    if hashlib.sha256(data).hexdigest() != WAV_SHA:
        raise Problem('转码结果与实测样本不同，请核对版本和音频。未发送。')
    return data


def request_once(key, data):
    boundary = 'W14-' + secrets.token_hex(16)
    start = ('--' + boundary + '\r\nContent-Disposition: form-data; name="file"; '
             'filename="student_speech.wav"\r\nContent-Type: audio/wav\r\n\r\n').encode('ascii')
    body = start + data + ('\r\n--' + boundary + '--\r\n').encode('ascii')
    conn = http.client.HTTPSConnection(HOST, timeout=45,context=ssl.create_default_context())
    try:
        # 固定 HTTPS 目标，只发一次，不跳转、不重试。
        conn.request('POST', ENDPOINT, body=body, headers={
            'Content-Type':'multipart/form-data; boundary=' + boundary,
            'Authorization':'Bearer ' + key,
            'Accept':'application/json'})
        response = conn.getresponse()
        if response.status != 200:
            raise Problem('HTTP ' + str(response.status) + '  ' + CODES.get(response.status,'调用未成功。请只提供这个状态码。'))
        payload = json.loads(response.read(131072))
    except Problem:
        raise
    except (OSError, http.client.HTTPException, ValueError, UnicodeError):
        raise Problem('未收到有效回复。请先核对网络和平台用量，勿重复发送。') from None
    finally:
        conn.close()
    if not isinstance(payload,dict):
        raise Problem('返回格式异常，未记录为成功。')
    text = payload.get('text')
    ms = payload.get('duration_ms')
    if not isinstance(text,str) or not text.strip() or not isinstance(ms,(int,float)) or not 24000<=ms<=29000:
        raise Problem('HTTP 200，但文本为空、字段或时长异常，暂不算验证成功。')
    if key in text or re.search(r'(?i)sk-[a-z0-9_.-]{8,}|authorization|bearer\s+',text):
        raise Problem('返回内容可能包含凭证，已停止显示和保存。')
    return text.strip(), int(ms)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--send', action='store_true', help='将课堂合成音频发往 DeepSeek，按量计费')
    args = parser.parse_args()
    data = prepare()
    print('课堂合成朗读已就绪，单声道 16 kHz、16 位 PCM WAV，约 26.41 秒。')
    if not args.send:
        print('本地预检通过，尚未发出请求。')
        return
    if not sys.stdin.isatty():
        raise Problem('请在交互式终端运行，不要把密钥写在命令里。')
    key = getpass.getpass('将向 DeepSeek 发送这段音频一次，可能计费。输入个人 API Key，留空取消：').strip()
    if not key:
        return
    if not re.fullmatch(r'sk-[A-Za-z0-9_.-]{12,}',key):
        raise Problem('密钥格式异常，未发送。')
    transcript, ms = request_once(key, data)
    print(f'HTTP 200  /  {ms} 毫秒')
    print(transcript)


if __name__ == '__main__':
    try:
        main()
    except Problem as exc:
        sys.exit(str(exc))
    except Exception:
        sys.exit('运行未完成，请核对文件、依赖和网络。请勿分享密钥。')
