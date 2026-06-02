/* eslint-disable @typescript-eslint/no-explicit-any */
const api = {
  // 查询用户及对应门店信息(全量)
  getUserStores: "GET /user-server/dealer/store/user",
  // 查询用户及对应门店信息(全量) 有效的门店信息
  getUserSyncStores: "/user-server/dealer/store/sap/query",

  //国际语言 全量
  getQdsConfig(data: any): any {
    // @ts-expect-error dynamic method
    return this.get(`/content-server/app-qds/download/${data.type}`);
  },
  // 数量导出
  stockCountingDownloadQtyVariance: function (data: any, option?: any): any {
    // @ts-expect-error dynamic method
    return this.post(`/inventory-server/counting/stock/model-import/template`, data, option);
  },
  addSellProducts(data: any): any {
    // @ts-expect-error dynamic method
    return this.post(`/mall-server/dealer/sale/staff/add`, data, {
      silent: true,
    });
  },
};

export default api;
