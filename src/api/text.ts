import request from '../utils/request';

const BASE_URL = 'https://service-one.jblapps.com:7070';

// 部门用户列表（pageSize 传 -1 表示不分页，返回全部数据）
// 注意：该接口需要鉴权，未带凭证时返回 { code: 401, msg: '您的app版本已停止使用，请下载捷普服务' }
export const fetchDeptUserList = (params?: Record<string, any>) => {
    return request({
        url: `${BASE_URL}/api/fac/DeptUser/list`,
        method: 'get',
        timeout: 15000,
        params: {
            pageSize: -1,
            ...params,
        },
    });
};
