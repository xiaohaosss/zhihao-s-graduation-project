/*
 * 文件名：zhengxin.js
 * 功能：金融科普网站个人征信页（zhengxin.html）的脚本
 *       公共功能（返回顶部、导航高亮）+ 常见问题折叠面板（点击标题展开或收起对应答案）
 * 作者：赵志浩　　日期：2026年
 * 网页公用
 */


/* ==================== 整个文件都能用的变量 ==================== */
/* 下面三个变量写在所有函数的外面，作用范围是整个文件，
   所以文件里任何一个函数都能直接读到它们、改它们。
   把它们放在这里是为了"记住状态"：比如按钮现在是不是亮着，
   要留到下一次滚动时还能拿来比较，不能每次重新判断。 */


/* 返回顶部动画的定时器编号。setInterval 每开一轮就会给一个编号，
   有了这个编号，才能在下一轮开始前把上一轮停掉，
   否则连点几下按钮，好几个定时器一起跑，页面会猛地弹上去。 */
var gundongDingShiQi = null;


/* 返回顶部按钮本身。造好以后存在这儿，后面滚动时直接用，
   不用每次都去页面里重新找一遍元素。 */
var fanhuiAnniu = null;


/* 按钮这会儿是不是已经显示出来了。
   存这个是为了做比较：只有"该不该显示"和"现在是不是显示"不一样时才动样式，
   状态没变就什么也不做，滚动起来才不卡。 */
var anniuYijingXianshi = false;


/* ==========================================================
   第一部分：公共功能（返回顶部按钮、导航栏当前项高亮）
   ========================================================== */
/* 这两件事每一页都要做，所以写在公共文件里，14 个内容页都能用上，
   不用每页各写一遍。 */


/* -------------------- 1.1 返回顶部按钮 -------------------- */


/* 造一个返回顶部按钮。
   页面上原本没有这个按钮，是脚本自己凭空造出来的：
   先建一个 div，给它起好类名（样子交给 CSS 去管），写好上面的字，
   挂到页面的最末尾，再给它绑上点击动作。 */
function chuangjianDingbuAnniu() {

    var anniu = document.createElement("div");  // 新建一个 div，当作按钮来用
    anniu.className = "huidaodingbu";           // 起类名，长什么样由 CSS 决定
    anniu.innerHTML = "返回<br>顶部";           // 按钮上的四个字，中间用 <br> 断成两行

    // 把这个新元素挂到页面末尾。不挂上去，它只是内存里的一个对象，用户在页面上看不见
    document.body.appendChild(anniu);

    // 存进外面的变量，以后滚动时直接拿它来改样式，不用再找一次
    fanhuiAnniu = anniu;

    // 绑上点击动作：一点就往页面顶部滚
    anniu.onclick = function () {
        pinghuaGundaoDingbu();
    };
}


/* 平滑地滚回页面顶部。
   浏览器自带的"跳回顶部"是一下子蹦上去，太生硬，所以自己做一个小动画：
   每 15 毫秒挪一小段，而且每次只挪"还剩的距离"的八分之一，
   所以离顶部越近挪得越少，看起来就是先快后慢，最后轻轻停下。 */
function pinghuaGundaoDingbu() {

    // 如果上一轮的动画还在跑，先停掉，否则连点几下会越滚越快
    if (gundongDingShiQi) {
        clearInterval(gundongDingShiQi);
    }

    gundongDingShiQi = setInterval(function () {

        // 现在是滚到了哪个位置。老浏览器和新浏览器把这个数存在两个不同的地方，
        // 用 || 取"有值的那个"：前一个取不到（是 0 或不存在）就用后一个
        var dangqianJuli = document.documentElement.scrollTop || document.body.scrollTop;

        // 这一步挪多远：剩下的距离除以 8，再向上取整，保证至少挪 1px
        var buchang = Math.ceil(dangqianJuli / 8);

        if (dangqianJuli > 0) {
            // 还没到顶，往上挪一步。两个地方都写一遍，哪个管用就哪个生效
            document.documentElement.scrollTop = dangqianJuli - buchang;
            document.body.scrollTop = dangqianJuli - buchang;
        } else {
            // 已经到顶了，把定时器停掉，不然它会一直空转
            clearInterval(gundongDingShiQi);
            gundongDingShiQi = null;
        }
    }, 15);
}


/* 盯着页面的滚动。
   滚过一屏（也就是往下翻了一整屏）就把返回顶部按钮亮出来，
   滚回去又把它收掉。这样按钮平时不碍事，需要的时候才出现。 */
function jiantingGundong() {

    window.onscroll = function () {

        // 页面现在滚了多远
        var gundongJuli = document.documentElement.scrollTop || document.body.scrollTop;

        // 窗口本身有多高，也就是"一屏"是多高
        var yipingGaodu = document.documentElement.clientHeight;

        // 按钮要是还没造好，就先什么都不做，免得报错
        if (!fanhuiAnniu) {
            return;
        }

        // 算一下这会儿该不该显示：滚过的距离超过一屏，就该显示了
        var yinggaiXianshi = gundongJuli > yipingGaodu;

        // 只有"该显示"和"现在正在显示"不一样，才去改样式。
        // 每滚一下都改一遍样式，页面会一卡一卡的
        if (yinggaiXianshi !== anniuYijingXianshi) {

            // 先把这次的状态记下来，下次滚动才有得比
            anniuYijingXianshi = yinggaiXianshi;

            if (yinggaiXianshi) {
                // 加上 xianshi 这个类名，按钮从透明慢慢浮出来
                fanhuiAnniu.className = "huidaodingbu xianshi";
            } else {
                // 去掉类名，按钮又慢慢淡下去
                fanhuiAnniu.className = "huidaodingbu";
            }
        }
    };
}


/* -------------------- 1.2 导航栏当前项高亮 -------------------- */


/* 导航栏高亮。
   15 个页面共用同一个导航栏，没法在 HTML 里手工把"当前页"标出来
   （每个页面都要标一次，容易漏）。所以改成让脚本自己看：
   现在打开的是哪个文件，就把导航里指向它的那一项点亮。 */
function gaoliangDaohang() {

    // 当前页面的完整路径，比如 /毕业设计/jijin.html
    var lujing = window.location.pathname;

    // 从最后一个斜杠后面截下来，剩下的就是文件名，比如 jijin.html
    var wenjianming = lujing.substring(lujing.lastIndexOf("/") + 1);

    // 如果文件名是空的（说明直接进的目录，没写具体页面），就当成首页
    if (wenjianming === "") {
        wenjianming = "shouye.html";
    }

    // 把导航栏里所有的链接一次性取出来，放进一个类似数组的清单
    var suoyouLianjie = document.querySelectorAll(".daohang a");

    // 挨个过一遍。这里用最普通的 for 循环，所有浏览器都认，不用管新语法
    for (var i = 0; i < suoyouLianjie.length; i++) {

        // 这个链接指向哪个文件
        var lianjieDizhi = suoyouLianjie[i].getAttribute("href");

        // 指向的和当前打开的是同一个文件，说明它就是当前页
        if (lianjieDizhi === wenjianming) {

            // 给它加上 dangqian 这个类名，CSS 里已经写好了金色高亮的样子
            suoyouLianjie[i].className = "dangqian";
        }
    }
}


/* ==========================================================
   第二部分：常见问题折叠面板
   ==========================================================
   只管“个人征信”页最底下那块常见问题：点标题，答案展开或收起。 */


/* -------------------- 2.1 本页变量 -------------------- */

/* 所有问题标题（h3），点一下展开或收起 */
/* 一次全取出来存着，初始化时挨个绑点击 */
var zhedieBiaoti = null;


/* -------------------- 2.2 展开 / 收起 -------------------- */

/* 展开 / 收起：往上一层找到整块，看类名有没有 dakai 来切换 */
function qiehuanZhedie() {

    // this 是被点的 h3，上一层就是整块
    var zhengkuai = this.parentNode;

    // indexOf 在类名里找 dakai：找到是 ≥0（展开着），找不到是 -1
    if (zhengkuai.className.indexOf("dakai") >= 0) {

        // 展开着就去掉 dakai，收起来
        zhengkuai.className = "zhedie-item";
    } else {

        // 收着就加上 dakai，两个类名中间空一格
        zhengkuai.className = "zhedie-item dakai";
    }
}


/* -------------------- 2.3 面板初始化 -------------------- */

/* 初始化：取出所有标题挨个绑点击，不用给每条单独加 id */
function chushihuaZhedie() {

    // 取所有 ".zhedie-item h3"，省得给每条单独加 id
    zhedieBiaoti = document.querySelectorAll(".zhedie-item h3");

    // 一条都没取到就结束，免得后面出错
    if (zhedieBiaoti.length === 0) {
        return;
    }

    for (var i = 0; i < zhedieBiaoti.length; i++) {

        // 直接把函数名给 onclick，点谁 this 就是谁
        zhedieBiaoti[i].onclick = qiehuanZhedie;
    }
}


/* ==========================================================
   第三部分：统一初始化
   ========================================================== */

/* 页面（含图片）全部加载完后依次执行：建返回顶部按钮 → 监听滚动 → 高亮导航 → 本页功能 */
function chushihua() {
    chuangjianDingbuAnniu();    // 第一步：创建返回顶部按钮
    jiantingGundong();          // 第二步：监听滚动，控制按钮显隐
    gaoliangDaohang();          // 第三步：高亮当前页面对应的导航项
    chushihuaZhedie();            // 第四步：初始化常见问题折叠面板
}

// 页面加载完成后自动执行初始化函数
window.onload = chushihua;
