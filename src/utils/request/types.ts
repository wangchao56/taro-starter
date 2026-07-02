/**
 * 请求层数据结构定义
 * ------------------------------------------------
 * 本层遵循后端约定的查询 DSL：
 * - 顶层 queryParam 用 logicalType 连接多个 SubLogical
 * - SubLogical 内部用 logicalType 连接多个 Comparison
 * - Comparison 描述单个字段的比较运算
 *
 * 后端要求字符串枚举值形如 '0=等于'，前端直接照抄传值即可。
 */

/** 排序方式 */
export type sortType = '0=升序' | '1=降序';

/** 逻辑连接词 */
export type logicalType = '0=并且' | '1=或者';

/** 比较运算符 */
export type comparisonType =
  | '0=等于'
  | '1=不等于'
  | '2=大于'
  | '3=大等于'
  | '4=小于'
  | '5=小等于'
  | '6=包含'
  | '7=开头包含'
  | '8=末尾包含';

/** 单字段比较条件 */
export interface Comparison {
  /** 字段 */
  key: string;
  comparisonType: comparisonType;
  /**
   * 值。后端约定：客户端传入的 "" 或 null 会被识别为 "NULL"，
   * 查询时后端再统一转为 null 处理。
   */
  value: any;
}

/** 子逻辑：把若干 Comparison 用 logicalType 连接 */
export interface SubLogical {
  logicalType: logicalType;
  /** 比较逻辑集合 */
  comparisons: Comparison[];
}

/** 顶层查询：把若干 SubLogical 用 logicalType 连接 */
export interface queryParam {
  logicalType: logicalType;
  /** 子逻辑集合 */
  subLogicals: SubLogical[];
}

/** 排序参数 */
export interface SortParam {
  /** 字段 */
  key: string;
  sortType: sortType;
}

/** 单条数据查询参数 */
export interface GetParam {
  /** 需要显示的字段集合，集合为 [] 则显示全部 */
  showFields: string[];
  queryParam: queryParam;
}

/** 多条数据查询参数 */
export interface GetAllParam {
  /** 需要显示的字段集合，集合为 [] 则显示全部 */
  showFields: string[];
  queryParam: queryParam;
  /** 排序参数 */
  sortParams: SortParam[];
}

/** 范围查询参数 */
export interface LimitParam {
  /** 需要显示的字段集合，集合为 [] 则显示全部 */
  showFields: string[];
  /** 数据在数据库中的开始位置索引 */
  index: number;
  /** 获取数据的总条数 */
  count: number;
  queryParam: queryParam;
  /** 排序参数 */
  sortParams: SortParam[];
}

/** 分组查询参数 */
export interface GroupByParam {
  /** 需要显示的字段集合，集合为 [] 则显示全部 */
  showFields: string[];
  queryParam: queryParam;
  /** 排序参数 */
  sortParams: SortParam[];
  /** 需要分组的字段 */
  groupField: string;
}

/** 通用响应外壳 */
export interface ResponsePackage<T> {
  /** 状态 */
  status: boolean;
  /** 消息 */
  message: string;
  /** 数据 */
  data: T;
}

/** 锁定查询结果 */
export interface LockResult<T> {
  /** 模块代码 */
  moduleCode: string;
  /** 模块名称 */
  moduleName: string;
  /** 已被锁定的数据 */
  locked: T[];
  /** 锁定中的数据 */
  locking: T[];
  /** 业务处理完成并解锁的数据 */
  finished: T[];
}

/**
 * 请求头预处理钩子
 * 业务方通过 `setBeforeRequest` 注入，可在此写入自定义鉴权字段
 */
export type BeforeRequestHook = (
  headers: Record<string, any>
) => Record<string, any> | Promise<Record<string, any>>;
