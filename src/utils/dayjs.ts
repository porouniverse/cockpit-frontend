import dayjs from "dayjs";
import "dayjs/locale/zh-cn";
import relativeTime from "dayjs/plugin/relativeTime";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
dayjs.extend(customParseFormat);

export default dayjs;
