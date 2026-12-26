(() => {
  var $reinterpret_view = new DataView(new ArrayBuffer(8));
  function $i64_reinterpret_f64(a) {
    $reinterpret_view.setBigUint64(0, BigInt.asUintN(64, a), false);
    return $reinterpret_view.getFloat64(0, false);
  }
  function _M0TPC16string10StringView(param0, param1, param2) {
    this.str = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidLimits(param0) {
    this._0 = param0;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidLimits.prototype.$tag = 0;
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13LimitExceeded(param0, param1, param2) {
    this._0 = param0;
    this._1 = param1;
    this._2 = param2;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13LimitExceeded.prototype.$tag = 1;
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13UnexpectedEof() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13UnexpectedEof.prototype.$tag = 2;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13UnexpectedEof__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13UnexpectedEof();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode18NonCanonicalVarint() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode18NonCanonicalVarint.prototype.$tag = 3;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode18NonCanonicalVarint__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode18NonCanonicalVarint();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14VarintOverflow() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14VarintOverflow.prototype.$tag = 4;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14VarintOverflow__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14VarintOverflow();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidHeader() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidHeader.prototype.$tag = 5;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidHeader__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidHeader();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14FormatMismatch() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14FormatMismatch.prototype.$tag = 6;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14FormatMismatch__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14FormatMismatch();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14InvalidColumns() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14InvalidColumns.prototype.$tag = 7;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14InvalidColumns__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14InvalidColumns();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode11InvalidName() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode11InvalidName.prototype.$tag = 8;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode11InvalidName__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode11InvalidName();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode11InvalidText() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode11InvalidText.prototype.$tag = 9;
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode17InvalidPrimaryKey() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode17InvalidPrimaryKey.prototype.$tag = 10;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode17InvalidPrimaryKey__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode17InvalidPrimaryKey();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10EmptyGroup() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10EmptyGroup.prototype.$tag = 11;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10EmptyGroup__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10EmptyGroup();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode16InvalidOperation() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode16InvalidOperation.prototype.$tag = 12;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode16InvalidOperation__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode16InvalidOperation();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode15InvalidIndirect() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode15InvalidIndirect.prototype.$tag = 13;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode15InvalidIndirect__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode15InvalidIndirect();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10InvalidTag() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10InvalidTag.prototype.$tag = 14;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10InvalidTag__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10InvalidTag();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10WrongWidth() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10WrongWidth.prototype.$tag = 15;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10WrongWidth__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10WrongWidth();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10InvalidKey() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10InvalidKey.prototype.$tag = 16;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10InvalidKey__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10InvalidKey();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode12InvalidField() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode12InvalidField.prototype.$tag = 17;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode12InvalidField__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode12InvalidField();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidUpdate() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidUpdate.prototype.$tag = 18;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidUpdate__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidUpdate();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode17ExpectedChangeset() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode17ExpectedChangeset.prototype.$tag = 19;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode17ExpectedChangeset__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode17ExpectedChangeset();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode12StreamClosed() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode12StreamClosed.prototype.$tag = 20;
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14SchemaMismatch() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14SchemaMismatch.prototype.$tag = 21;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14SchemaMismatch__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14SchemaMismatch();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode16SequenceConflict() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode16SequenceConflict.prototype.$tag = 22;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode16SequenceConflict__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode16SequenceConflict();
  function _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13MergeConflict() {}
  _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13MergeConflict.prototype.$tag = 23;
  var _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13MergeConflict__ = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13MergeConflict();
  function _M0TPC15bytes9BytesView(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  var $bytes_literal$0 = new Uint8Array([0]);
  function _M0DTPC14json4Json4Null() {}
  _M0DTPC14json4Json4Null.prototype.$tag = 0;
  var _M0DTPC14json4Json4Null__ = new _M0DTPC14json4Json4Null();
  function _M0DTPC14json4Json4True() {}
  _M0DTPC14json4Json4True.prototype.$tag = 1;
  var _M0DTPC14json4Json4True__ = new _M0DTPC14json4Json4True();
  function _M0DTPC14json4Json5False() {}
  _M0DTPC14json4Json5False.prototype.$tag = 2;
  var _M0DTPC14json4Json5False__ = new _M0DTPC14json4Json5False();
  function _M0DTPC14json4Json6Number(param0, param1) {
    this._0 = param0;
    this._1 = param1;
  }
  _M0DTPC14json4Json6Number.prototype.$tag = 3;
  function _M0DTPC14json4Json6String(param0) {
    this._0 = param0;
  }
  _M0DTPC14json4Json6String.prototype.$tag = 4;
  function _M0DTPC14json4Json5Array(param0) {
    this._0 = param0;
  }
  _M0DTPC14json4Json5Array.prototype.$tag = 5;
  function _M0DTPC14json4Json6Object(param0) {
    this._0 = param0;
  }
  _M0DTPC14json4Json6Object.prototype.$tag = 6;
  function _M0TPB9ArrayViewGUsRPC14json4JsonEE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  var $bytes_literal$1 = new Uint8Array();
  function _M0TP214newtype_2dstar17sqlite__changeset16ChangegroupStats(param0, param1, param2, param3, param4, param5, param6) {
    this.input_bytes = param0;
    this.input_tables = param1;
    this.input_cells = param2;
    this.input_changes = param3;
    this.output_tables = param4;
    this.output_changes = param5;
    this.cancellations = param6;
  }
  var _M0FPB22uint64__to__string__js = (num, radix) => num.toString(radix);
  function $oob() {
    throw new Error("Index out of bounds");
  }
  class $PanicError extends Error {}
  function $panic(message) {
    throw new $PanicError(message);
  }
  function _M0TPB13StringBuilder(param0) {
    this.val = param0;
  }
  var _M0FPB12random__seed = () => {
    const cryptoObj = globalThis.crypto;
    if (cryptoObj != null && typeof cryptoObj.getRandomValues === "function") {
      try {
        const array = new Uint32Array(1);
        cryptoObj.getRandomValues(array);
        return array[0] | 0; // Convert to signed 32
      } catch (_) {
        // The host refuses Web Crypto here, e.g. Workers at module load
      }
    }
    return Math.floor(Math.random() * 0x100000000) | 0; // Fallback to Math.random
  };
  function _M0TPB6Hasher(param0) {
    this.acc = param0;
  }
  var _M0FPB19int__to__string__js = (x, radix) => {
    return x.toString(radix);
  };
  var _M0FPB20uint__to__string__js = (x, radix) => {
    return (x >>> 0).toString(radix);
  };
  var _M0FPB21int64__to__string__js = (num, radix) => BigInt.asIntN(64, num).toString(radix);
  function _M0TPB4IterGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(param0, param1) {
    this.f = param0;
    this.size_hint = param1;
  }
  function $makebytes(a, b) {
    const arr = new Uint8Array(a);
    if (b !== 0) {
      arr.fill(b);
    }
    return arr;
  }
  function _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset6ChangeE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0TPB8MutLocalGiE(param0) {
    this.val = param0;
  }
  function _M0TPB9ArrayViewGsE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0TPB5ArrayGRPC15debug13ContentParensE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0TPB5ArrayGiE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0TPB5ArrayGbE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function $bytes_equal(a, b) {
      if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }
  function _M0TPB5ArrayGsE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function $make_array_len_and_init(a, b) {
    const arr = new Array(a);
    arr.fill(b);
    return arr;
  }
  function _M0TPB3MapGsRPC14json4JsonE(param0, param1, param2, param3, param4, param5, param6) {
    this.entries = param0;
    this.size = param1;
    this.capacity = param2;
    this.capacity_mask = param3;
    this.grow_at = param4;
    this.head = param5;
    this.tail = param6;
  }
  function _M0TPB3MapGziE(param0, param1, param2, param3, param4, param5, param6) {
    this.entries = param0;
    this.size = param1;
    this.capacity = param2;
    this.capacity_mask = param3;
    this.grow_at = param4;
    this.head = param5;
    this.tail = param6;
  }
  function _M0TPB3MapGzOiE(param0, param1, param2, param3, param4, param5, param6) {
    this.entries = param0;
    this.size = param1;
    this.capacity = param2;
    this.capacity_mask = param3;
    this.grow_at = param4;
    this.head = param5;
    this.tail = param6;
  }
  function _M0TPB3MapGzbE(param0, param1, param2, param3, param4, param5, param6) {
    this.entries = param0;
    this.size = param1;
    this.capacity = param2;
    this.capacity_mask = param3;
    this.grow_at = param4;
    this.head = param5;
    this.tail = param6;
  }
  function _M0TPB3MapGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(param0, param1, param2, param3, param4, param5, param6) {
    this.entries = param0;
    this.size = param1;
    this.capacity = param2;
    this.capacity_mask = param3;
    this.grow_at = param4;
    this.head = param5;
    this.tail = param6;
  }
  function _M0TPB3MapGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(param0, param1, param2, param3, param4, param5, param6) {
    this.entries = param0;
    this.size = param1;
    this.capacity = param2;
    this.capacity_mask = param3;
    this.grow_at = param4;
    this.head = param5;
    this.tail = param6;
  }
  function _M0TPB5EntryGsRPC14json4JsonE(param0, param1, param2, param3, param4, param5) {
    this.prev = param0;
    this.next = param1;
    this.psl = param2;
    this.hash = param3;
    this.key = param4;
    this.value = param5;
  }
  function _M0TPB5EntryGziE(param0, param1, param2, param3, param4, param5) {
    this.prev = param0;
    this.next = param1;
    this.psl = param2;
    this.hash = param3;
    this.key = param4;
    this.value = param5;
  }
  function _M0TPB5EntryGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(param0, param1, param2, param3, param4, param5) {
    this.prev = param0;
    this.next = param1;
    this.psl = param2;
    this.hash = param3;
    this.key = param4;
    this.value = param5;
  }
  function _M0TPB5EntryGzRP214newtype_2dstar17sqlite__changeset9GroupEditE(param0, param1, param2, param3, param4, param5) {
    this.prev = param0;
    this.next = param1;
    this.psl = param2;
    this.hash = param3;
    this.key = param4;
    this.value = param5;
  }
  function _M0TPB5EntryGzOiE(param0, param1, param2, param3, param4, param5) {
    this.prev = param0;
    this.next = param1;
    this.psl = param2;
    this.hash = param3;
    this.key = param4;
    this.value = param5;
  }
  function _M0TPB5EntryGzRP214newtype_2dstar17sqlite__changeset10ContendersE(param0, param1, param2, param3, param4, param5) {
    this.prev = param0;
    this.next = param1;
    this.psl = param2;
    this.hash = param3;
    this.key = param4;
    this.value = param5;
  }
  function _M0TPB5EntryGzbE(param0, param1, param2, param3, param4, param5) {
    this.prev = param0;
    this.next = param1;
    this.psl = param2;
    this.hash = param3;
    this.key = param4;
    this.value = param5;
  }
  function _M0TPB5EntryGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(param0, param1, param2, param3, param4, param5) {
    this.prev = param0;
    this.next = param1;
    this.psl = param2;
    this.hash = param3;
    this.key = param4;
    this.value = param5;
  }
  function _M0TPB5EntryGzRP214newtype_2dstar17sqlite__changeset10GroupTableE(param0, param1, param2, param3, param4, param5) {
    this.prev = param0;
    this.next = param1;
    this.psl = param2;
    this.hash = param3;
    this.key = param4;
    this.value = param5;
  }
  function _M0TPB5EntryGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(param0, param1, param2, param3, param4, param5) {
    this.prev = param0;
    this.next = param1;
    this.psl = param2;
    this.hash = param3;
    this.key = param4;
    this.value = param5;
  }
  function _M0DTPC16option6OptionGOiE4None() {}
  _M0DTPC16option6OptionGOiE4None.prototype.$tag = 0;
  var _M0DTPC16option6OptionGOiE4None__ = new _M0DTPC16option6OptionGOiE4None();
  function _M0DTPC16option6OptionGOiE4Some(param0) {
    this._0 = param0;
  }
  _M0DTPC16option6OptionGOiE4Some.prototype.$tag = 1;
  function _M0DTPC16option6OptionGORP214newtype_2dstar17sqlite__changeset8GroupRowE4None() {}
  _M0DTPC16option6OptionGORP214newtype_2dstar17sqlite__changeset8GroupRowE4None.prototype.$tag = 0;
  var _M0DTPC16option6OptionGORP214newtype_2dstar17sqlite__changeset8GroupRowE4None__ = new _M0DTPC16option6OptionGORP214newtype_2dstar17sqlite__changeset8GroupRowE4None();
  function _M0DTPC16option6OptionGORP214newtype_2dstar17sqlite__changeset8GroupRowE4Some(param0) {
    this._0 = param0;
  }
  _M0DTPC16option6OptionGORP214newtype_2dstar17sqlite__changeset8GroupRowE4Some.prototype.$tag = 1;
  function _M0TPB8MutLocalGORPB5EntryGsRPC14json4JsonEE(param0) {
    this.val = param0;
  }
  function _M0TPB8MutLocalGORPB5EntryGziEE(param0) {
    this.val = param0;
  }
  function _M0TPB8MutLocalGORPB5EntryGzOiEE(param0) {
    this.val = param0;
  }
  function _M0TPB8MutLocalGORPB5EntryGiORP214newtype_2dstar17sqlite__changeset8GroupRowEE(param0) {
    this.val = param0;
  }
  function _M0TPB8MutLocalGORPB5EntryGiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(param0) {
    this.val = param0;
  }
  function $compare_int(a, b) {
    return (a >= b) - (a <= b);
  }
  function _M0TPB5ArrayGyE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0TPB12MutArrayViewGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset4CellE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0TPB9ArrayViewGRPC16string10StringViewE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0TPC15float17FloatingDecimal32(param0, param1) {
    this.mantissa = param0;
    this.exponent = param1;
  }
  function $i32_reinterpret_f32(a) {
    $reinterpret_view.setFloat32(0, a, true);
    return $reinterpret_view.getInt32(0, true);
  }
  function _M0TPC16buffer6Buffer(param0, param1) {
    this.data = param0;
    this.len = param1;
  }
  function _M0TPB9ArrayViewGyE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0TPB5ArrayGRPC14json10WriteFrameE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0DTPC14json10WriteFrame5Array(param0, param1) {
    this._0 = param0;
    this._1 = param1;
  }
  _M0DTPC14json10WriteFrame5Array.prototype.$tag = 0;
  function _M0DTPC14json10WriteFrame6Object(param0, param1) {
    this._0 = param0;
    this._1 = param1;
  }
  _M0DTPC14json10WriteFrame6Object.prototype.$tag = 1;
  function _M0TPB5ArrayGRPC15debug4ReprE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0DTPC15debug4Repr7UnitLit() {}
  _M0DTPC15debug4Repr7UnitLit.prototype.$tag = 0;
  function _M0DTPC15debug4Repr7Integer(param0) {
    this._0 = param0;
  }
  _M0DTPC15debug4Repr7Integer.prototype.$tag = 1;
  function _M0DTPC15debug4Repr9DoubleLit(param0) {
    this._0 = param0;
  }
  _M0DTPC15debug4Repr9DoubleLit.prototype.$tag = 2;
  function _M0DTPC15debug4Repr8FloatLit(param0) {
    this._0 = param0;
  }
  _M0DTPC15debug4Repr8FloatLit.prototype.$tag = 3;
  function _M0DTPC15debug4Repr7BoolLit(param0) {
    this._0 = param0;
  }
  _M0DTPC15debug4Repr7BoolLit.prototype.$tag = 4;
  function _M0DTPC15debug4Repr7CharLit(param0) {
    this._0 = param0;
  }
  _M0DTPC15debug4Repr7CharLit.prototype.$tag = 5;
  function _M0DTPC15debug4Repr9StringLit(param0) {
    this._0 = param0;
  }
  _M0DTPC15debug4Repr9StringLit.prototype.$tag = 6;
  function _M0DTPC15debug4Repr5Tuple(param0) {
    this._0 = param0;
  }
  _M0DTPC15debug4Repr5Tuple.prototype.$tag = 7;
  function _M0DTPC15debug4Repr5Array(param0) {
    this._0 = param0;
  }
  _M0DTPC15debug4Repr5Array.prototype.$tag = 8;
  function _M0DTPC15debug4Repr6Record(param0) {
    this._0 = param0;
  }
  _M0DTPC15debug4Repr6Record.prototype.$tag = 9;
  function _M0DTPC15debug4Repr4Enum(param0, param1) {
    this._0 = param0;
    this._1 = param1;
  }
  _M0DTPC15debug4Repr4Enum.prototype.$tag = 10;
  function _M0DTPC15debug4Repr3Map(param0) {
    this._0 = param0;
  }
  _M0DTPC15debug4Repr3Map.prototype.$tag = 11;
  function _M0DTPC15debug4Repr11RecordField(param0, param1) {
    this._0 = param0;
    this._1 = param1;
  }
  _M0DTPC15debug4Repr11RecordField.prototype.$tag = 12;
  function _M0DTPC15debug4Repr14EnumLabeledArg(param0, param1) {
    this._0 = param0;
    this._1 = param1;
  }
  _M0DTPC15debug4Repr14EnumLabeledArg.prototype.$tag = 13;
  function _M0DTPC15debug4Repr6Opaque(param0, param1) {
    this._0 = param0;
    this._1 = param1;
  }
  _M0DTPC15debug4Repr6Opaque.prototype.$tag = 14;
  function _M0DTPC15debug4Repr7Literal(param0) {
    this._0 = param0;
  }
  _M0DTPC15debug4Repr7Literal.prototype.$tag = 15;
  function _M0DTPC15debug4Repr8MapEntry(param0, param1) {
    this._0 = param0;
    this._1 = param1;
  }
  _M0DTPC15debug4Repr8MapEntry.prototype.$tag = 16;
  function _M0DTPC15debug4Repr7Omitted() {}
  _M0DTPC15debug4Repr7Omitted.prototype.$tag = 17;
  var _M0DTPC15debug4Repr7Omitted__ = new _M0DTPC15debug4Repr7Omitted();
  function _M0TPC15debug13ContentParens(param0, param1) {
    this.size = param0;
    this.lines = param1;
  }
  function _M0TPC15debug7Content(param0, param1, param2) {
    this.size = param0;
    this.lines = param1;
    this.needs_parens = param2;
  }
  function _M0TPB5ArrayGRPC16string10StringViewE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  var _M0FPC28encoding3hex12has__to__hex = (bytes) => typeof bytes.toHex === "function";
  var _M0FPC28encoding3hex7to__hex = (bytes, start, length) => (length === bytes.length
    ? bytes
    : bytes.subarray(start, start + length)).toHex();
  var $bytes_literal$2 = new Uint8Array([48,49,50,51,52,53,54,55,56,57,97,98,99,100,101,102]);
  var _M0FPC28encoding4utf816decode__utf8__js = ((preserveBOMDecoder, dropBOMDecoder) => function(bytes, start, len, preserveBOM) {
     try {
       const end = start + len;
       const slice = bytes.subarray(start, end);
       const decoder = preserveBOM ? preserveBOMDecoder : dropBOMDecoder;
       return [decoder.decode(slice)];
     } catch (_) {
       return [];
     }
   })(
     new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }),
     new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }),
   );
  function _M0DTPC16result6ResultGsRPC28encoding4utf89MalformedE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGsRPC28encoding4utf89MalformedE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGsRPC28encoding4utf89MalformedE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGsRPC28encoding4utf89MalformedE2Ok.prototype.$tag = 1;
  function _M0DTPC15error5Error60moonbitlang_2fcore_2fencoding_2futf8_2eMalformed_2eMalformed(param0) {
    this._0 = param0;
  }
  _M0DTPC15error5Error60moonbitlang_2fcore_2fencoding_2futf8_2eMalformed_2eMalformed.prototype.$tag = 1;
  function _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(param0, param1, param2, param3, param4, param5) {
    this._0 = param0;
    this._1 = param1;
    this._2 = param2;
    this._3 = param3;
    this._4 = param4;
    this._5 = param5;
  }
  _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError.prototype.$tag = 0;
  function _M0TPB5ArrayGUOsRPC15debug4ReprEE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function $i64_trunc_f64(a) {
    if (Number.isNaN(a)) return 0n;
    if (a >= 9223372036854775807) return 9223372036854775807n;
    if (a <= -9223372036854775808) return 9223372036854775808n;
    return BigInt.asUintN(64, BigInt(Math.trunc(a)));
  }
  function $compare_int64(a, b) {
    const c = BigInt.asIntN(64, a);
    const d = BigInt.asIntN(64, b);
    if (c < d) return -1;
    if (c > d) return 1;
    return 0;
  }
  function $f64_convert_i64(a) {
    return Number(BigInt.asIntN(64, a));
  }
  function $compare_float(a, b) {
    return (a >= b) - (a <= b);
  }
  function $compare_uint64(a, b) {
    if (a < b) return -1;
    if (a > b) return 1;
    return 0;
  }
  function _M0TP214newtype_2dstar17sqlite__changeset5Batch(param0, param1, param2) {
    this.format = param0;
    this.tables = param1;
    this.length_notes = param2;
  }
  function _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset11LintWarningE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0TP214newtype_2dstar17sqlite__changeset6Limits(param0, param1, param2, param3) {
    this.max_bytes = param0;
    this.max_columns = param1;
    this.max_cells = param2;
    this.max_tables = param3;
  }
  function _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0DTP214newtype_2dstar17sqlite__changeset2Op6Insert(param0) {
    this._0 = param0;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset2Op6Insert.prototype.$tag = 0;
  function _M0DTP214newtype_2dstar17sqlite__changeset2Op6Delete(param0) {
    this._0 = param0;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset2Op6Delete.prototype.$tag = 1;
  function _M0DTP214newtype_2dstar17sqlite__changeset2Op6Update(param0, param1) {
    this._0 = param0;
    this._1 = param1;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset2Op6Update.prototype.$tag = 2;
  function _M0DTP214newtype_2dstar17sqlite__changeset2Op11PatchDelete(param0) {
    this._0 = param0;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset2Op11PatchDelete.prototype.$tag = 3;
  function _M0DTP214newtype_2dstar17sqlite__changeset2Op11PatchUpdate(param0) {
    this._0 = param0;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset2Op11PatchUpdate.prototype.$tag = 4;
  function _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset6ChangeRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset6ChangeRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset6ChangeRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset6ChangeRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0TP214newtype_2dstar17sqlite__changeset6Change(param0, param1) {
    this.indirect = param0;
    this.op = param1;
  }
  function _M0DTPC16result6ResultGRPB5ArrayGRP214newtype_2dstar17sqlite__changeset6ChangeERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRPB5ArrayGRP214newtype_2dstar17sqlite__changeset6ChangeERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGRPB5ArrayGRP214newtype_2dstar17sqlite__changeset6ChangeERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRPB5ArrayGRP214newtype_2dstar17sqlite__changeset6ChangeERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5TableRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5TableRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5TableRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5TableRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0TP214newtype_2dstar17sqlite__changeset5Table(param0, param1, param2) {
    this.raw_name = param0;
    this.pk = param1;
    this.changes = param2;
  }
  function _M0DTPC16result6ResultGRPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGRPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0TP214newtype_2dstar17sqlite__changeset5Tally(param0, param1, param2, param3, param4, param5, param6, param7, param8) {
    this.header = param0;
    this.keys = param1;
    this.inserts = param2;
    this.deletes = param3;
    this.updates = param4;
    this.indirect = param5;
    this.cells = param6;
    this.patch = param7;
    this.dropped = param8;
  }
  function _M0TP214newtype_2dstar17sqlite__changeset12TableSummary(param0, param1, param2, param3, param4, param5, param6, param7, param8, param9, param10, param11, param12) {
    this.raw_name = param0;
    this.pk = param1;
    this.column_count = param2;
    this.pk_columns = param3;
    this.changes = param4;
    this.inserts = param5;
    this.deletes = param6;
    this.updates = param7;
    this.indirect = param8;
    this.cells = param9;
    this.wire_bytes = param10;
    this.patch_bytes = param11;
    this.dropped_old_values = param12;
  }
  function _M0TPB9ArrayViewGUzbEE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0TP214newtype_2dstar17sqlite__changeset7Summary(param0, param1, param2, param3, param4, param5, param6, param7, param8, param9, param10, param11, param12) {
    this.format = param0;
    this.table_groups = param1;
    this.tables = param2;
    this.has_duplicate_table_groups = param3;
    this.changes = param4;
    this.inserts = param5;
    this.deletes = param6;
    this.updates = param7;
    this.indirect = param8;
    this.cells = param9;
    this.wire_bytes = param10;
    this.patch_bytes = param11;
    this.dropped_old_values = param12;
  }
  function _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0DTP214newtype_2dstar17sqlite__changeset11StreamEvent11TableHeader(param0, param1, param2) {
    this._0 = param0;
    this._1 = param1;
    this._2 = param2;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset11StreamEvent11TableHeader.prototype.$tag = 0;
  function _M0DTP214newtype_2dstar17sqlite__changeset11StreamEvent3Row(param0, param1) {
    this._0 = param0;
    this._1 = param1;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset11StreamEvent3Row.prototype.$tag = 1;
  function _M0DTP214newtype_2dstar17sqlite__changeset11StreamEvent3End(param0) {
    this._0 = param0;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset11StreamEvent3End.prototype.$tag = 2;
  function _M0DTPC16result6ResultGOiRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGOiRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGOiRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGOiRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0TP214newtype_2dstar17sqlite__changeset11LintWarning(param0, param1, param2, param3, param4) {
    this.code = param0;
    this.offset = param1;
    this.table_index = param2;
    this.change_index = param3;
    this.column_index = param4;
  }
  function _M0DTP214newtype_2dstar17sqlite__changeset8LintCode16NonMinimalLength() {}
  _M0DTP214newtype_2dstar17sqlite__changeset8LintCode16NonMinimalLength.prototype.$tag = 0;
  var _M0DTP214newtype_2dstar17sqlite__changeset8LintCode16NonMinimalLength__ = new _M0DTP214newtype_2dstar17sqlite__changeset8LintCode16NonMinimalLength();
  function _M0DTP214newtype_2dstar17sqlite__changeset8LintCode14EmptyTableName() {}
  _M0DTP214newtype_2dstar17sqlite__changeset8LintCode14EmptyTableName.prototype.$tag = 1;
  var _M0DTP214newtype_2dstar17sqlite__changeset8LintCode14EmptyTableName__ = new _M0DTP214newtype_2dstar17sqlite__changeset8LintCode14EmptyTableName();
  function _M0DTP214newtype_2dstar17sqlite__changeset8LintCode11NonUtf8Name() {}
  _M0DTP214newtype_2dstar17sqlite__changeset8LintCode11NonUtf8Name.prototype.$tag = 2;
  var _M0DTP214newtype_2dstar17sqlite__changeset8LintCode11NonUtf8Name__ = new _M0DTP214newtype_2dstar17sqlite__changeset8LintCode11NonUtf8Name();
  function _M0DTP214newtype_2dstar17sqlite__changeset8LintCode19IrregularPrimaryKey() {}
  _M0DTP214newtype_2dstar17sqlite__changeset8LintCode19IrregularPrimaryKey.prototype.$tag = 3;
  var _M0DTP214newtype_2dstar17sqlite__changeset8LintCode19IrregularPrimaryKey__ = new _M0DTP214newtype_2dstar17sqlite__changeset8LintCode19IrregularPrimaryKey();
  function _M0DTP214newtype_2dstar17sqlite__changeset8LintCode15EmptyTableGroup() {}
  _M0DTP214newtype_2dstar17sqlite__changeset8LintCode15EmptyTableGroup.prototype.$tag = 4;
  var _M0DTP214newtype_2dstar17sqlite__changeset8LintCode15EmptyTableGroup__ = new _M0DTP214newtype_2dstar17sqlite__changeset8LintCode15EmptyTableGroup();
  function _M0DTP214newtype_2dstar17sqlite__changeset8LintCode14ExplicitNewKey() {}
  _M0DTP214newtype_2dstar17sqlite__changeset8LintCode14ExplicitNewKey.prototype.$tag = 5;
  var _M0DTP214newtype_2dstar17sqlite__changeset8LintCode14ExplicitNewKey__ = new _M0DTP214newtype_2dstar17sqlite__changeset8LintCode14ExplicitNewKey();
  function _M0DTP214newtype_2dstar17sqlite__changeset8LintCode18KeyOnlyPatchUpdate() {}
  _M0DTP214newtype_2dstar17sqlite__changeset8LintCode18KeyOnlyPatchUpdate.prototype.$tag = 6;
  var _M0DTP214newtype_2dstar17sqlite__changeset8LintCode18KeyOnlyPatchUpdate__ = new _M0DTP214newtype_2dstar17sqlite__changeset8LintCode18KeyOnlyPatchUpdate();
  function _M0DTP214newtype_2dstar17sqlite__changeset8LintCode19DuplicateTableGroup() {}
  _M0DTP214newtype_2dstar17sqlite__changeset8LintCode19DuplicateTableGroup.prototype.$tag = 7;
  var _M0DTP214newtype_2dstar17sqlite__changeset8LintCode19DuplicateTableGroup__ = new _M0DTP214newtype_2dstar17sqlite__changeset8LintCode19DuplicateTableGroup();
  function _M0DTP214newtype_2dstar17sqlite__changeset8LintCode14MalformedModel(param0) {
    this._0 = param0;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset8LintCode14MalformedModel.prototype.$tag = 8;
  function _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined() {}
  _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined.prototype.$tag = 0;
  var _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__ = new _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined();
  function _M0DTP214newtype_2dstar17sqlite__changeset4Cell4Null() {}
  _M0DTP214newtype_2dstar17sqlite__changeset4Cell4Null.prototype.$tag = 1;
  var _M0DTP214newtype_2dstar17sqlite__changeset4Cell4Null__ = new _M0DTP214newtype_2dstar17sqlite__changeset4Cell4Null();
  function _M0DTP214newtype_2dstar17sqlite__changeset4Cell7Integer(param0) {
    this._0 = param0;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset4Cell7Integer.prototype.$tag = 2;
  function _M0DTP214newtype_2dstar17sqlite__changeset4Cell8RealBits(param0) {
    this._0 = param0;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset4Cell8RealBits.prototype.$tag = 3;
  function _M0DTP214newtype_2dstar17sqlite__changeset4Cell4Text(param0) {
    this._0 = param0;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset4Cell4Text.prototype.$tag = 4;
  function _M0DTP214newtype_2dstar17sqlite__changeset4Cell4Blob(param0) {
    this._0 = param0;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset4Cell4Blob.prototype.$tag = 5;
  function _M0TP214newtype_2dstar17sqlite__changeset6Reader(param0, param1, param2, param3, param4, param5, param6, param7, param8, param9, param10, param11, param12, param13, param14, param15, param16, param17, param18, param19, param20, param21, param22, param23, param24, param25, param26) {
    this.limits = param0;
    this.strict = param1;
    this.streaming = param2;
    this.format = param3;
    this.consumed = param4;
    this.phase = param5;
    this.scratch = param6;
    this.var_start = param7;
    this.var_count = param8;
    this.var_value = param9;
    this.ti = param10;
    this.ri = param11;
    this.header_start = param12;
    this.name_start = param13;
    this.pk = param14;
    this.keys = param15;
    this.row_start = param16;
    this.opcode = param17;
    this.indirect = param18;
    this.first = param19;
    this.second = param20;
    this.slots = param21;
    this.cells = param22;
    this.slot = param23;
    this.modified = param24;
    this.tag = param25;
    this.need = param26;
  }
  function _M0TP214newtype_2dstar17sqlite__changeset7Scratch(param0) {
    this.buf = param0;
  }
  function _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset12TableSummaryE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0TPB8MutLocalGORP214newtype_2dstar17sqlite__changeset5TallyE(param0) {
    this.val = param0;
  }
  function _M0TPB8MutLocalGRP214newtype_2dstar17sqlite__changeset6FormatE(param0) {
    this.val = param0;
  }
  function _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset7SummaryRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset7SummaryRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset7SummaryRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset7SummaryRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0DTPC16result6ResultGzRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGzRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGzRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGzRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0DTPC16result6ResultGURP214newtype_2dstar17sqlite__changeset5BatchiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGURP214newtype_2dstar17sqlite__changeset5BatchiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGURP214newtype_2dstar17sqlite__changeset5BatchiERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGURP214newtype_2dstar17sqlite__changeset5BatchiERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0TP214newtype_2dstar17sqlite__changeset8Conflict(param0, param1, param2, param3, param4, param5) {
    this.kind = param0;
    this.local_table_index = param1;
    this.remote_table_index = param2;
    this.local_change_index = param3;
    this.remote_change_index = param4;
    this.column_index = param5;
  }
  function _M0TP214newtype_2dstar17sqlite__changeset7KeyMove(param0, param1, param2, param3) {
    this.source = param0;
    this.target = param1;
    this.column = param2;
    this.alternative = param3;
  }
  function _M0TP214newtype_2dstar17sqlite__changeset10Contenders(param0, param1) {
    this.first = param0;
    this.partner = param1;
  }
  function _M0TPB9ArrayViewGUzRP214newtype_2dstar17sqlite__changeset10BranchRowsEE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0DTP214newtype_2dstar17sqlite__changeset10BranchRows9LocalOnly(param0) {
    this._0 = param0;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset10BranchRows9LocalOnly.prototype.$tag = 0;
  function _M0DTP214newtype_2dstar17sqlite__changeset10BranchRows10RemoteOnly(param0) {
    this._0 = param0;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset10BranchRows10RemoteOnly.prototype.$tag = 1;
  function _M0DTP214newtype_2dstar17sqlite__changeset10BranchRows12BothBranches(param0, param1) {
    this._0 = param0;
    this._1 = param1;
  }
  _M0DTP214newtype_2dstar17sqlite__changeset10BranchRows12BothBranches.prototype.$tag = 2;
  function _M0TP214newtype_2dstar17sqlite__changeset11BranchEntry(param0, param1) {
    this.position = param0;
    this.row = param1;
  }
  function _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0TPB9ArrayViewGUzRP214newtype_2dstar17sqlite__changeset10ContendersEE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE3Err.prototype.$tag = 0;
  function _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE2Ok.prototype.$tag = 1;
  function _M0TP214newtype_2dstar17sqlite__changeset8GroupRow(param0, param1, param2, param3, param4) {
    this.original = param0;
    this.current = param1;
    this.change = param2;
    this.composed = param3;
    this.replacement = param4;
  }
  function _M0TP214newtype_2dstar17sqlite__changeset10GroupTable(param0, param1, param2, param3, param4) {
    this.raw_name = param0;
    this.pk = param1;
    this.columns = param2;
    this.index = param3;
    this.rows = param4;
  }
  function _M0TPB9ArrayViewGUziEE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0TPB9ArrayViewGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0TP214newtype_2dstar17sqlite__changeset10GroupDeltaGziE(param0, param1) {
    this.base = param0;
    this.pending = param1;
  }
  function _M0TPB9ArrayViewGUzOiEE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0TP214newtype_2dstar17sqlite__changeset10GroupDeltaGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(param0, param1) {
    this.base = param0;
    this.pending = param1;
  }
  function _M0TPB9ArrayViewGUiORP214newtype_2dstar17sqlite__changeset8GroupRowEE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0TP214newtype_2dstar17sqlite__changeset9GroupEdit(param0, param1, param2, param3) {
    this.table = param0;
    this.index = param1;
    this.rows = param2;
    this.extra_records = param3;
  }
  function _M0TPB9ArrayViewGUzRP214newtype_2dstar17sqlite__changeset9GroupEditEE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset10GroupTableE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0TP214newtype_2dstar17sqlite__changeset11Changegroup(param0, param1, param2, param3) {
    this.limits = param0;
    this.tables = param1;
    this.format = param2;
    this.counts = param3;
  }
  function _M0TPB9ArrayViewGUzRP214newtype_2dstar17sqlite__changeset10GroupTableEE(param0, param1, param2) {
    this.buf = param0;
    this.start = param1;
    this.end = param2;
  }
  function _M0DTPC16result6ResultGURP214newtype_2dstar17sqlite__changeset14ConflictReportRPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableEERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGURP214newtype_2dstar17sqlite__changeset14ConflictReportRPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableEERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGURP214newtype_2dstar17sqlite__changeset14ConflictReportRPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableEERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGURP214newtype_2dstar17sqlite__changeset14ConflictReportRPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableEERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0TP214newtype_2dstar17sqlite__changeset14ConflictReport(param0, param1) {
    this.conflicts = param0;
    this.resolved = param1;
  }
  function _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset8ConflictE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset11MergeResultRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset11MergeResultRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset11MergeResultRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset11MergeResultRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0TP214newtype_2dstar17sqlite__changeset11MergeResult(param0, param1) {
    this.batch = param0;
    this.report = param1;
  }
  function _M0TPB5ArrayGRPC14json4JsonE(param0, param1) {
    this.buf = param0;
    this.len = param1;
  }
  function _M0DTPC16result6ResultGOURP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset7SummaryERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGOURP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset7SummaryERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGOURP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset7SummaryERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGOURP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset7SummaryERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0DTPC16result6ResultGRPC14json4JsonRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRPC14json4JsonRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err.prototype.$tag = 0;
  function _M0DTPC16result6ResultGRPC14json4JsonRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(param0) {
    this._0 = param0;
  }
  _M0DTPC16result6ResultGRPC14json4JsonRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok.prototype.$tag = 1;
  function _M0TPB8MutLocalGORP214newtype_2dstar17sqlite__changeset14ConflictReportE(param0) {
    this.val = param0;
  }
  var _M0FP052String_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow = { method_0: _M0IP016_24default__implPB4Show6outputGsE, method_1: _M0IPC16string6StringPB4Show10to__string };
  var _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger = { method_0: _M0IPB13StringBuilderPB6Logger13write__string, method_1: _M0IP016_24default__implPB6Logger16write__substringGRPB13StringBuilderE, method_2: _M0IPB13StringBuilderPB6Logger11write__view, method_3: _M0IPB13StringBuilderPB6Logger11write__char, method_4: _M0IP016_24default__implPB6Logger28write__string__interpolationGRPB13StringBuilderE, method_5: _M0IP016_24default__implPB6Logger5writeGRPB13StringBuilderE };
  var _M0FPB18double__max__value = $i64_reinterpret_f64(9218868437227405311n);
  var _M0FPB18double__min__value = $i64_reinterpret_f64(18442240474082181119n);
  var _M0MPB4Iter4nextN6constrS550GUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE = 0;
  var _M0MPB4Iter4nextN6constrS551GUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE = 0;
  var _M0MPB4Iter4IterN6constrS628GUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE = 0;
  var _M0FPC15float25f2s__pow5__inv__split__hi = [2305843009213693952n, 1844674407370955161n, 1475739525896764129n, 1180591620717411303n, 1888946593147858085n, 1511157274518286468n, 1208925819614629174n, 1934281311383406679n, 1547425049106725343n, 1237940039285380274n, 1980704062856608439n, 1584563250285286751n, 1267650600228229401n, 2028240960365167042n, 1622592768292133633n, 1298074214633706907n, 2076918743413931051n, 1661534994731144841n, 1329227995784915872n, 2126764793255865396n, 1701411834604692317n, 1361129467683753853n, 2177807148294006166n, 1742245718635204932n, 1393796574908163946n, 2230074519853062314n, 1784059615882449851n, 1427247692705959881n, 2283596308329535809n, 1826877046663628647n, 1461501637330902918n];
  var _M0FPC15float20f2s__pow5__split__hi = [1152921504606846976n, 1441151880758558720n, 1801439850948198400n, 2251799813685248000n, 1407374883553280000n, 1759218604441600000n, 2199023255552000000n, 1374389534720000000n, 1717986918400000000n, 2147483648000000000n, 1342177280000000000n, 1677721600000000000n, 2097152000000000000n, 1310720000000000000n, 1638400000000000000n, 2048000000000000000n, 1280000000000000000n, 1600000000000000000n, 2000000000000000000n, 1250000000000000000n, 1562500000000000000n, 1953125000000000000n, 1220703125000000000n, 1525878906250000000n, 1907348632812500000n, 1192092895507812500n, 1490116119384765625n, 1862645149230957031n, 1164153218269348144n, 1455191522836685180n, 1818989403545856475n, 2273736754432320594n, 1421085471520200371n, 1776356839400250464n, 2220446049250313080n, 1387778780781445675n, 1734723475976807094n, 2168404344971008868n, 1355252715606880542n, 1694065894508600678n, 2117582368135750847n, 1323488980084844279n, 1654361225106055349n, 2067951531382569187n, 1292469707114105741n, 1615587133892632177n, 2019483917365790221n, 1262177448353618888n];
  var _M0FPC15debug14print__contentN6recordS3256 = new _M0TPC16string10StringView("\n", 0, 1);
  var _M0MPC16string6String4trimN6recordS1066 = new _M0TPC16string10StringView("\t\n\r ", 0, 4);
  var _M0FPC15debug15compact__middleN6recordS3135 = new _M0TPC16string10StringView("", 0, 0);
  var _M0FPC15debug15compact__middleN6recordS3136 = new _M0TPC16string10StringView(" ", 0, 1);
  var _M0FPC15debug15compact__middleN6recordS3137 = new _M0TPC16string10StringView(",", 0, 1);
  var _M0FPC15debug14compact__linesN6recordS3147 = new _M0TPC16string10StringView(" ", 0, 1);
  var _M0FPC15debug14compact__linesN6recordS3148 = new _M0TPC16string10StringView(" ", 0, 1);
  var _M0FPC15debug14compact__linesN6recordS3149 = new _M0TPC16string10StringView("", 0, 0);
  var _M0FPC15debug14compact__linesN6recordS3150 = new _M0TPC16string10StringView("(", 0, 1);
  var _M0FPC15debug14compact__linesN6recordS3151 = new _M0TPC16string10StringView(" ", 0, 1);
  var _M0FPC15debug19bracket__seq__linesN6recordS3199 = new _M0TPC16string10StringView("", 0, 0);
  var _M0FPB4seed = _M0FPB12random__seed();
  var _M0MP214newtype_2dstar17sqlite__changeset6Limits8validateN6constrS3548 = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidLimits(0);
  var _M0MP214newtype_2dstar17sqlite__changeset6Limits8validateN6constrS3549 = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidLimits(1);
  var _M0MP214newtype_2dstar17sqlite__changeset6Limits8validateN6constrS3550 = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidLimits(2);
  var _M0MP214newtype_2dstar17sqlite__changeset6Limits8validateN6constrS3551 = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidLimits(3);
  var _M0FPB11find__indexN6constrS2400 = 0;
  var _M0FPB11find__indexN6constrS2401 = 0;
  var _M0FP214newtype_2dstar17sqlite__changeset15validate__batchN6recordS3565 = new _M0TPC15bytes9BytesView($bytes_literal$0, 0, 1);
  const _p = "Preview limit exceeded (128 changes per input).";
  const _bind = [{ _0: "error", _1: new _M0DTPC14json4Json6String(_p) }];
  const _p$2 = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind, 0, 1), undefined);
  var _M0FP214newtype_2dstar9inspector9too__many = new _M0DTPC14json4Json6Object(_p$2);
  var _M0MP214newtype_2dstar17sqlite__changeset6Reader6columnN6constrS3775 = 1;
  var _M0MP214newtype_2dstar17sqlite__changeset6Reader11start__cellN6constrS3835 = 1;
  var _M0MP214newtype_2dstar17sqlite__changeset6Reader8boundaryN6constrS3799 = 1;
  var _M0MP214newtype_2dstar17sqlite__changeset6Reader8boundaryN6constrS3800 = 0;
  var _M0MP214newtype_2dstar17sqlite__changeset6Reader6acceptN6constrS3788 = 0;
  var _M0MP214newtype_2dstar17sqlite__changeset6Reader6acceptN6constrS3789 = 0;
  var _M0MP214newtype_2dstar17sqlite__changeset6Reader6acceptN6constrS3790 = 0;
  var _M0MP214newtype_2dstar17sqlite__changeset6Reader4feedN6recordS3858 = new _M0TPC15bytes9BytesView($bytes_literal$1, 0, 0);
  var _M0MP214newtype_2dstar17sqlite__changeset11Changegroup11new_2einnerN6recordS4846 = new _M0TP214newtype_2dstar17sqlite__changeset16ChangegroupStats(0, 0, 0, 0, 0, 0, 0);
  var _M0MP214newtype_2dstar17sqlite__changeset11Changegroup10accumulateN6constrS4778 = 0;
  var _M0FP214newtype_2dstar17sqlite__changeset14detect__formatN6constrS3948 = 0;
  var _M0FP214newtype_2dstar17sqlite__changeset14detect__formatN6constrS3949 = 1;
  function _M0MPC16uint646UInt6418to__string_2einner(self, radix) {
    return _M0FPB22uint64__to__string__js(self, radix);
  }
  function _M0MPC16string10StringView12unsafe__view(self, start, end) {
    return new _M0TPC16string10StringView(self.str, self.start + start | 0, self.start + end | 0);
  }
  function _M0FPB13consume4__acc(acc, input) {
    const _p$3 = (acc >>> 0) + ((Math.imul(input, -1028477379) | 0) >>> 0) | 0;
    return Math.imul(_p$3 << 17 | (_p$3 >>> 15 | 0), 668265263) | 0;
  }
  function _M0MPB6Hasher8consume4(self, input) {
    self.acc = _M0FPB13consume4__acc(self.acc, input);
  }
  function _M0MPB6Hasher13combine__uint(self, value) {
    self.acc = (self.acc >>> 0) + (4 >>> 0) | 0;
    _M0MPB6Hasher8consume4(self, value);
  }
  function _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGRPC16string10StringViewEE(dst, dst_offset, src, src_offset, len) {
    if (dst === src && dst_offset < src_offset) {
      let _tmp = 0;
      while (true) {
        const i = _tmp;
        if (i < len) {
          const _tmp$2 = dst_offset + i | 0;
          const _tmp$3 = src_offset + i | 0;
          if (_tmp$2 >>> 0 < dst.length) {
            dst[_tmp$2] = _tmp$3 >>> 0 < src.length ? src[_tmp$3] : $oob();
          } else {
            $oob();
          }
          _tmp = i + 1 | 0;
          continue;
        } else {
          return;
        }
      }
    } else {
      let _tmp = len - 1 | 0;
      let _tmp$2 = len > 0;
      while (true) {
        const i = _tmp;
        const _more = _tmp$2;
        if (_more) {
          const _tmp$3 = dst_offset + i | 0;
          const _tmp$4 = src_offset + i | 0;
          if (_tmp$3 >>> 0 < dst.length) {
            dst[_tmp$3] = _tmp$4 >>> 0 < src.length ? src[_tmp$4] : $oob();
          } else {
            $oob();
          }
          _tmp = i - 1 | 0;
          _tmp$2 = i > 0;
          continue;
        } else {
          return;
        }
      }
    }
  }
  function _M0MPC15array10FixedArray12unsafe__blitGyE(dst, dst_offset, src, src_offset, len) {
    if (dst === src && dst_offset < src_offset) {
      let _tmp = 0;
      while (true) {
        const i = _tmp;
        if (i < len) {
          const _tmp$2 = dst_offset + i | 0;
          const _tmp$3 = src_offset + i | 0;
          if (_tmp$2 >>> 0 < dst.length) {
            dst[_tmp$2] = _tmp$3 >>> 0 < src.length ? src[_tmp$3] : $oob();
          } else {
            $oob();
          }
          _tmp = i + 1 | 0;
          continue;
        } else {
          return;
        }
      }
    } else {
      let _tmp = len - 1 | 0;
      let _tmp$2 = len > 0;
      while (true) {
        const i = _tmp;
        const _more = _tmp$2;
        if (_more) {
          const _tmp$3 = dst_offset + i | 0;
          const _tmp$4 = src_offset + i | 0;
          if (_tmp$3 >>> 0 < dst.length) {
            dst[_tmp$3] = _tmp$4 >>> 0 < src.length ? src[_tmp$4] : $oob();
          } else {
            $oob();
          }
          _tmp = i - 1 | 0;
          _tmp$2 = i > 0;
          continue;
        } else {
          return;
        }
      }
    }
  }
  function _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGiEE(dst, dst_offset, src, src_offset, len) {
    if (dst === src && dst_offset < src_offset) {
      let _tmp = 0;
      while (true) {
        const i = _tmp;
        if (i < len) {
          const _tmp$2 = dst_offset + i | 0;
          const _tmp$3 = src_offset + i | 0;
          if (_tmp$2 >>> 0 < dst.length) {
            dst[_tmp$2] = _tmp$3 >>> 0 < src.length ? src[_tmp$3] : $oob();
          } else {
            $oob();
          }
          _tmp = i + 1 | 0;
          continue;
        } else {
          return;
        }
      }
    } else {
      let _tmp = len - 1 | 0;
      let _tmp$2 = len > 0;
      while (true) {
        const i = _tmp;
        const _more = _tmp$2;
        if (_more) {
          const _tmp$3 = dst_offset + i | 0;
          const _tmp$4 = src_offset + i | 0;
          if (_tmp$3 >>> 0 < dst.length) {
            dst[_tmp$3] = _tmp$4 >>> 0 < src.length ? src[_tmp$4] : $oob();
          } else {
            $oob();
          }
          _tmp = i - 1 | 0;
          _tmp$2 = i > 0;
          continue;
        } else {
          return;
        }
      }
    }
  }
  function _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGyEE(dst, dst_offset, src, src_offset, len) {
    if (dst === src && dst_offset < src_offset) {
      let _tmp = 0;
      while (true) {
        const i = _tmp;
        if (i < len) {
          const _tmp$2 = dst_offset + i | 0;
          const _tmp$3 = src_offset + i | 0;
          if (_tmp$2 >>> 0 < dst.length) {
            dst[_tmp$2] = _tmp$3 >>> 0 < src.length ? src[_tmp$3] : $oob();
          } else {
            $oob();
          }
          _tmp = i + 1 | 0;
          continue;
        } else {
          return;
        }
      }
    } else {
      let _tmp = len - 1 | 0;
      let _tmp$2 = len > 0;
      while (true) {
        const i = _tmp;
        const _more = _tmp$2;
        if (_more) {
          const _tmp$3 = dst_offset + i | 0;
          const _tmp$4 = src_offset + i | 0;
          if (_tmp$3 >>> 0 < dst.length) {
            dst[_tmp$3] = _tmp$4 >>> 0 < src.length ? src[_tmp$4] : $oob();
          } else {
            $oob();
          }
          _tmp = i - 1 | 0;
          _tmp$2 = i > 0;
          continue;
        } else {
          return;
        }
      }
    }
  }
  function _M0MPB18UninitializedArray12unsafe__blitGyE(dst, dst_offset, src, src_offset, len) {
    _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGyEE(dst, dst_offset, src, src_offset, len);
  }
  function _M0MPB18UninitializedArray12unsafe__blitGRPC16string10StringViewE(dst, dst_offset, src, src_offset, len) {
    _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGRPC16string10StringViewEE(dst, dst_offset, src, src_offset, len);
  }
  function _M0MPB18UninitializedArray12unsafe__blitGiE(dst, dst_offset, src, src_offset, len) {
    _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGiEE(dst, dst_offset, src, src_offset, len);
  }
  function _M0MPB18UninitializedArray23unsafe__make__and__blitGyE(src, allocate_len, src_offset, dst_offset, blit_len) {
    const dst = new Uint8Array(allocate_len);
    _M0MPB18UninitializedArray12unsafe__blitGyE(dst, dst_offset, src, src_offset, blit_len);
    return dst;
  }
  function _M0MPB18UninitializedArray23unsafe__make__and__blitGRPC16string10StringViewE(src, allocate_len, src_offset, dst_offset, blit_len) {
    const dst = new Array(allocate_len);
    _M0MPB18UninitializedArray12unsafe__blitGRPC16string10StringViewE(dst, dst_offset, src, src_offset, blit_len);
    return dst;
  }
  function _M0MPB18UninitializedArray23unsafe__make__and__blitGiE(src, allocate_len, src_offset, dst_offset, blit_len) {
    const dst = new Array(allocate_len);
    _M0MPB18UninitializedArray12unsafe__blitGiE(dst, dst_offset, src, src_offset, blit_len);
    return dst;
  }
  function _M0MPB13StringBuilder13write__objectGlE(self, obj) {
    _M0IP016_24default__implPB4Show6outputGlE(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
  }
  function _M0MPB13StringBuilder13write__objectGRPC16string10StringViewE(self, obj) {
    const _p$3 = { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger };
    _p$3.method_table.method_2(_p$3.self, obj);
  }
  function _M0MPB13StringBuilder13write__objectGcE(self, obj) {
    _M0IP016_24default__implPB4Show6outputGcE(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
  }
  function _M0MPB13StringBuilder13write__objectGsE(self, obj) {
    _M0IP016_24default__implPB4Show6outputGsE(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
  }
  function _M0MPB13StringBuilder13write__objectGiE(self, obj) {
    _M0IP016_24default__implPB4Show6outputGiE(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
  }
  function _M0MPB13StringBuilder13write__objectGRP214newtype_2dstar17sqlite__changeset8LintCodeE(self, obj) {
    _M0IP214newtype_2dstar17sqlite__changeset8LintCodePB4Show6output(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
  }
  function _M0MPB13StringBuilder13write__objectGdE(self, obj) {
    _M0IP016_24default__implPB4Show6outputGdE(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
  }
  function _M0MPB18UninitializedArray23make__and__blit_2einnerGRPC16string10StringViewE(src, allocate_len, len, src_offset, dst_offset) {
    let _tmp;
    if (allocate_len >= 0) {
      let _tmp$2;
      if (len >= 0) {
        let _tmp$3;
        const _p$3 = src.length;
        if (src_offset >= 0 && src_offset <= (_p$3 - len | 0)) {
          _tmp$3 = dst_offset >= 0 && dst_offset <= (allocate_len - len | 0);
        } else {
          _tmp$3 = false;
        }
        _tmp$2 = _tmp$3;
      } else {
        _tmp$2 = false;
      }
      _tmp = _tmp$2;
    } else {
      _tmp = false;
    }
    if (_tmp) {
      return _M0MPB18UninitializedArray23unsafe__make__and__blitGRPC16string10StringViewE(src, allocate_len, src_offset, dst_offset, len);
    } else {
      const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
      const _p$3 = "bounds check failed: allocate_len = ";
      _string_builder.val = `${_string_builder.val}${_p$3}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, allocate_len);
      const _p$4 = ", src_offset = ";
      _string_builder.val = `${_string_builder.val}${_p$4}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, src_offset);
      const _p$5 = ", dst_offset = ";
      _string_builder.val = `${_string_builder.val}${_p$5}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, dst_offset);
      const _p$6 = ", len = ";
      _string_builder.val = `${_string_builder.val}${_p$6}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, len);
      const _p$7 = ", src.length = ";
      _string_builder.val = `${_string_builder.val}${_p$7}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, src.length);
      return $panic(_string_builder.val);
    }
  }
  function _M0MPB18UninitializedArray23make__and__blit_2einnerGiE(src, allocate_len, len, src_offset, dst_offset) {
    let _tmp;
    if (allocate_len >= 0) {
      let _tmp$2;
      if (len >= 0) {
        let _tmp$3;
        const _p$3 = src.length;
        if (src_offset >= 0 && src_offset <= (_p$3 - len | 0)) {
          _tmp$3 = dst_offset >= 0 && dst_offset <= (allocate_len - len | 0);
        } else {
          _tmp$3 = false;
        }
        _tmp$2 = _tmp$3;
      } else {
        _tmp$2 = false;
      }
      _tmp = _tmp$2;
    } else {
      _tmp = false;
    }
    if (_tmp) {
      return _M0MPB18UninitializedArray23unsafe__make__and__blitGiE(src, allocate_len, src_offset, dst_offset, len);
    } else {
      const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
      const _p$3 = "bounds check failed: allocate_len = ";
      _string_builder.val = `${_string_builder.val}${_p$3}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, allocate_len);
      const _p$4 = ", src_offset = ";
      _string_builder.val = `${_string_builder.val}${_p$4}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, src_offset);
      const _p$5 = ", dst_offset = ";
      _string_builder.val = `${_string_builder.val}${_p$5}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, dst_offset);
      const _p$6 = ", len = ";
      _string_builder.val = `${_string_builder.val}${_p$6}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, len);
      const _p$7 = ", src.length = ";
      _string_builder.val = `${_string_builder.val}${_p$7}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, src.length);
      return $panic(_string_builder.val);
    }
  }
  function _M0MPB18UninitializedArray19unsafe__blit__fixedGyE(dst, dst_offset, src, src_offset, len) {
    let _tmp = len - 1 | 0;
    let _tmp$2 = len > 0;
    while (true) {
      const i = _tmp;
      const _more = _tmp$2;
      if (_more) {
        const _tmp$3 = dst_offset + i | 0;
        const _tmp$4 = src_offset + i | 0;
        if (_tmp$3 >>> 0 < dst.length) {
          dst[_tmp$3] = _tmp$4 >>> 0 < src.length ? src[_tmp$4] : $oob();
        } else {
          $oob();
        }
        _tmp = i - 1 | 0;
        _tmp$2 = i > 0;
        continue;
      } else {
        return;
      }
    }
  }
  function _M0MPB18UninitializedArray36unsafe__make__and__blit__from__fixedGyE(src, allocate_len, src_offset, dst_offset, blit_len) {
    const dst = new Uint8Array(allocate_len);
    _M0MPB18UninitializedArray19unsafe__blit__fixedGyE(dst, dst_offset, src, src_offset, blit_len);
    return dst;
  }
  function _M0MPB13StringBuilder21StringBuilder_2einner(capacity) {
    return capacity >= 0 ? new _M0TPB13StringBuilder("") : $panic("capacity must be non-negative");
  }
  function _M0IPB13StringBuilderPB6Logger11write__char(self, ch) {
    self.val = `${self.val}${String.fromCodePoint(ch)}`;
  }
  function _M0IPB13StringBuilderPB6Logger13write__string(self, str) {
    self.val = `${self.val}${str}`;
  }
  function _M0FPB32code__point__of__surrogate__pair(leading, trailing) {
    return (((Math.imul(leading - 55296 | 0, 1024) | 0) + trailing | 0) - 56320 | 0) + 65536 | 0;
  }
  function _M0MPC16string6String16unsafe__char__at(self, index) {
    const c1 = self.charCodeAt(index);
    if (c1 >= 55296 && c1 <= 56319) {
      const c2 = self.charCodeAt(index + 1 | 0);
      return _M0FPB32code__point__of__surrogate__pair(c1, c2);
    } else {
      return c1;
    }
  }
  function _M0MPC14byte4Byte7to__hexN14to__hex__digitS451(i) {
    if (i < 10) {
      const _p$3 = (i + 48 | 0) & 255;
      return _p$3;
    } else {
      const _p$3 = (i + 97 | 0) & 255;
      const _p$4 = (_p$3 - 10 | 0) & 255;
      return _p$4;
    }
  }
  function _M0MPC14byte4Byte7to__hex(b) {
    const _self = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    _M0IPB13StringBuilderPB6Logger11write__char(_self, _M0MPC14byte4Byte7to__hexN14to__hex__digitS451((b / 16 | 0) & 255));
    _M0IPB13StringBuilderPB6Logger11write__char(_self, _M0MPC14byte4Byte7to__hexN14to__hex__digitS451((b % 16 | 0) & 255));
    const _p$3 = _self;
    return _p$3.val;
  }
  function _M0MPC16string6String26unsafe__clamp__end__offset(self, base, lo, end_bound, end) {
    const rel_lo = lo - base | 0;
    const len = end_bound - base | 0;
    if (end <= rel_lo) {
      return lo;
    } else {
      if (end >= len) {
        return end_bound;
      } else {
        const pos = base + end | 0;
        let _tmp;
        const _p$3 = self.charCodeAt(pos);
        if (_p$3 >= 56320 && _p$3 <= 57343) {
          const _p$4 = self.charCodeAt(pos - 1 | 0);
          _tmp = _p$4 >= 55296 && _p$4 <= 56319;
        } else {
          _tmp = false;
        }
        if (_tmp) {
          return pos - 1 | 0;
        } else {
          return pos;
        }
      }
    }
  }
  function _M0MPC16string6String28unsafe__clamp__start__offset(self, base, end_bound, start) {
    const len = end_bound - base | 0;
    if (start <= 0) {
      return base;
    } else {
      if (start >= len) {
        return end_bound;
      } else {
        const pos = base + start | 0;
        let _tmp;
        const _p$3 = self.charCodeAt(pos);
        if (_p$3 >= 56320 && _p$3 <= 57343) {
          const _p$4 = self.charCodeAt(pos - 1 | 0);
          _tmp = _p$4 >= 55296 && _p$4 <= 56319;
        } else {
          _tmp = false;
        }
        if (_tmp) {
          return pos + 1 | 0;
        } else {
          return pos;
        }
      }
    }
  }
  function _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS469(self, logger, seg, i) {
    if (i > seg) {
      const _bind$2 = self.str;
      const _bind$3 = self.start;
      const _bind$4 = self.end;
      const _bind$5 = _M0MPC16string6String28unsafe__clamp__start__offset(_bind$2, _bind$3, _bind$4, seg);
      const _bind$6 = _M0MPC16string6String26unsafe__clamp__end__offset(_bind$2, _bind$3, _bind$5, _bind$4, i);
      logger.method_table.method_2(logger.self, new _M0TPC16string10StringView(_bind$2, _bind$5, _bind$6));
      return;
    } else {
      return;
    }
  }
  function _M0MPC16string10StringView18escape__to_2einner(self, logger, quote) {
    if (quote) {
      logger.method_table.method_3(logger.self, 34);
    }
    const len = self.end - self.start | 0;
    let _tmp = 0;
    let _tmp$2 = 0;
    _L: while (true) {
      const i = _tmp;
      const seg = _tmp$2;
      if (i >= len) {
        _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS469(self, logger, seg, i);
        break;
      }
      const code = self.str.charCodeAt(self.start + i | 0);
      let c;
      _L$2: {
        switch (code) {
          case 34: {
            c = code;
            break _L$2;
          }
          case 92: {
            c = code;
            break _L$2;
          }
          case 10: {
            _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS469(self, logger, seg, i);
            logger.method_table.method_0(logger.self, "\\n");
            _tmp = i + 1 | 0;
            _tmp$2 = i + 1 | 0;
            continue _L;
          }
          case 13: {
            _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS469(self, logger, seg, i);
            logger.method_table.method_0(logger.self, "\\r");
            _tmp = i + 1 | 0;
            _tmp$2 = i + 1 | 0;
            continue _L;
          }
          case 8: {
            _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS469(self, logger, seg, i);
            logger.method_table.method_0(logger.self, "\\b");
            _tmp = i + 1 | 0;
            _tmp$2 = i + 1 | 0;
            continue _L;
          }
          case 9: {
            _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS469(self, logger, seg, i);
            logger.method_table.method_0(logger.self, "\\t");
            _tmp = i + 1 | 0;
            _tmp$2 = i + 1 | 0;
            continue _L;
          }
          default: {
            if (code < 32) {
              _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS469(self, logger, seg, i);
              logger.method_table.method_0(logger.self, "\\u{");
              logger.method_table.method_4(logger.self, { self: _M0MPC14byte4Byte7to__hex(code & 255), method_table: _M0FP052String_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
              logger.method_table.method_0(logger.self, "}");
              _tmp = i + 1 | 0;
              _tmp$2 = i + 1 | 0;
              continue _L;
            } else {
              _tmp = i + 1 | 0;
              continue _L;
            }
          }
        }
      }
      _M0MPC16string10StringView18escape__to_2einnerN14flush__segmentS469(self, logger, seg, i);
      logger.method_table.method_3(logger.self, 92);
      logger.method_table.method_3(logger.self, c);
      _tmp = i + 1 | 0;
      _tmp$2 = i + 1 | 0;
      continue;
    }
    if (quote) {
      logger.method_table.method_3(logger.self, 34);
      return;
    } else {
      return;
    }
  }
  function _M0MPC16string6String14escape_2einner(self, quote) {
    const buf = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    _M0MPC16string10StringView18escape__to_2einner(new _M0TPC16string10StringView(self, 0, self.length), { self: buf, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger }, quote);
    return buf.val;
  }
  function _M0MPB6Hasher7combineGzE(self, value) {
    _M0IPC15bytes5BytesPB4Hash13hash__combine(value, self);
  }
  function _M0MPB6Hasher7combineGRPC15bytes9BytesViewE(self, value) {
    _M0IPC15bytes9BytesViewPB4Hash13hash__combine(value, self);
  }
  function _M0IP016_24default__implPB2Eq10not__equalGOzE(x, y) {
    return !_M0IPC16option6OptionPB2Eq5equalGzE(x, y);
  }
  function _M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset6FormatE(x, y) {
    return !_M0IP214newtype_2dstar17sqlite__changeset6FormatPB2Eq5equal(x, y);
  }
  function _M0IP016_24default__implPB2Eq10not__equalGRPC16string10StringViewE(x, y) {
    return !_M0IPC16string10StringViewPB2Eq5equal(x, y);
  }
  function _M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(x, y) {
    return !_M0IP214newtype_2dstar17sqlite__changeset4CellPB2Eq5equal(x, y);
  }
  function _M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset14ConflictPolicyE(x, y) {
    return !_M0IP214newtype_2dstar17sqlite__changeset14ConflictPolicyPB2Eq5equal(x, y);
  }
  function _M0MPB6Hasher14Hasher_2einner(seed) {
    return new _M0TPB6Hasher((seed >>> 0) + (374761393 >>> 0) | 0);
  }
  function _M0MPB6Hasher6Hasher(seed$46$opt) {
    let seed;
    if (seed$46$opt === undefined) {
      seed = _M0FPB4seed;
    } else {
      const _Some = seed$46$opt;
      seed = _Some;
    }
    return _M0MPB6Hasher14Hasher_2einner(seed);
  }
  function _M0FPB14avalanche__acc(acc) {
    let acc$2 = acc;
    acc$2 = acc$2 ^ (acc$2 >>> 15 | 0);
    acc$2 = Math.imul(acc$2, -2048144777) | 0;
    acc$2 = acc$2 ^ (acc$2 >>> 13 | 0);
    acc$2 = Math.imul(acc$2, -1028477379) | 0;
    acc$2 = acc$2 ^ (acc$2 >>> 16 | 0);
    return acc$2;
  }
  function _M0FPB13finalize__acc(acc) {
    return _M0FPB14avalanche__acc(acc);
  }
  function _M0MPB6Hasher8finalize(self) {
    return _M0FPB13finalize__acc(self.acc);
  }
  function _M0IP016_24default__implPB4Hash4hashGzE(self) {
    const h = _M0MPB6Hasher6Hasher(undefined);
    _M0MPB6Hasher7combineGzE(h, self);
    return _M0MPB6Hasher8finalize(h);
  }
  function _M0IP016_24default__implPB6Logger28write__string__interpolationGRPB13StringBuilderE(self, show) {
    show.method_table.method_0(show.self, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
  }
  function _M0IP016_24default__implPB6Logger5writeGRPB13StringBuilderE(self, show) {
    show.method_table.method_0(show.self, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
  }
  function _M0IP016_24default__implPB6Logger16write__substringGRPB13StringBuilderE(self, value, start, len) {
    const _bind$2 = start + len | 0;
    const _bind$3 = value.length;
    const _bind$4 = _M0MPC16string6String28unsafe__clamp__start__offset(value, 0, _bind$3, start);
    const _bind$5 = _M0MPC16string6String26unsafe__clamp__end__offset(value, 0, _bind$4, _bind$3, _bind$2);
    _M0IPB13StringBuilderPB6Logger11write__view(self, new _M0TPC16string10StringView(value, _bind$4, _bind$5));
  }
  function _M0IP016_24default__implPB4Show6outputGlE(self, logger) {
    logger.method_table.method_0(logger.self, _M0IPC15int645Int64PB4Show10to__string(self));
  }
  function _M0IP016_24default__implPB4Show6outputGcE(self, logger) {
    logger.method_table.method_0(logger.self, _M0IPC14char4CharPB4Show10to__string(self));
  }
  function _M0IP016_24default__implPB4Show6outputGsE(self, logger) {
    logger.method_table.method_0(logger.self, self);
  }
  function _M0IP016_24default__implPB4Show6outputGiE(self, logger) {
    logger.method_table.method_0(logger.self, _M0IPC13int3IntPB4Show10to__string(self));
  }
  function _M0IP016_24default__implPB4Show6outputGdE(self, logger) {
    logger.method_table.method_0(logger.self, _M0IPC16double6DoublePB4Show10to__string(self));
  }
  function _M0IP016_24default__implPB4Show10to__stringGRP214newtype_2dstar17sqlite__changeset12ConflictKindE(self) {
    const logger = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    _M0IP214newtype_2dstar17sqlite__changeset12ConflictKindPB4Show6output(self, { self: logger, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
    return logger.val;
  }
  function _M0IP016_24default__implPB4Show10to__stringGRP214newtype_2dstar17sqlite__changeset9ErrorCodeE(self) {
    const logger = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    _M0IP214newtype_2dstar17sqlite__changeset9ErrorCodePB4Show6output(self, { self: logger, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
    return logger.val;
  }
  function _M0IP016_24default__implPB4Show10to__stringGRP214newtype_2dstar17sqlite__changeset12SessionErrorE(self) {
    const logger = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    _M0IP214newtype_2dstar17sqlite__changeset12SessionErrorPB4Show6output(self, { self: logger, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
    return logger.val;
  }
  function _M0MPB4Iter4nextGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(self) {
    const _func = self.f;
    const result = _func();
    const _bind$2 = self.size_hint;
    if (result === undefined) {
      self.size_hint = _M0MPB4Iter4nextN6constrS551GUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE;
    } else {
      if (_bind$2 === undefined) {
      } else {
        const _Some = _bind$2;
        const _n = _Some;
        self.size_hint = _n > 0 ? _n - 1 | 0 : _M0MPB4Iter4nextN6constrS550GUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE;
      }
    }
    return result;
  }
  function _M0MPC13int3Int18to__string_2einner(self, radix) {
    return _M0FPB19int__to__string__js(self, radix);
  }
  function _M0MPC14uint4UInt18to__string_2einner(self, radix) {
    return _M0FPB20uint__to__string__js(self, radix);
  }
  function _M0MPC15int645Int6418to__string_2einner(self, radix) {
    return _M0FPB21int64__to__string__js(self, radix);
  }
  function _M0MPB4Iter4IterGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(f, size_hint) {
    let size_hint$2;
    if (size_hint === undefined) {
      size_hint$2 = undefined;
    } else {
      const _Some = size_hint;
      const _n = _Some;
      size_hint$2 = _n > 0 ? _n : _M0MPB4Iter4IterN6constrS628GUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE;
    }
    return new _M0TPB4IterGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(f, size_hint$2);
  }
  function _M0MPC16string10StringView9to__owned(self) {
    return self.str.substring(self.start, self.end);
  }
  function _M0MPC16string6String20unsafe__range__equal(self, start, other, other_start, len) {
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < len) {
        if (self.charCodeAt(start + i | 0) === other.charCodeAt(other_start + i | 0)) {
        } else {
          return false;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return true;
  }
  function _M0IPC16string10StringViewPB2Eq5equal(self, other) {
    const len = self.end - self.start | 0;
    if (len === (other.end - other.start | 0)) {
      if (self.str === other.str && self.start === other.start) {
        return true;
      }
      return _M0MPC16string6String20unsafe__range__equal(self.str, self.start, other.str, other.start, len);
    } else {
      return false;
    }
  }
  function _M0MPC16string6String28unsafe__exact__start__offset(self, base, end_bound, start) {
    const len = end_bound - base | 0;
    if (start >= 0 && start <= len) {
      const pos = base + start | 0;
      if (start > 0 && start < len) {
        const _p$3 = self.charCodeAt(pos);
        if (!(_p$3 >= 56320 && _p$3 <= 57343)) {
        } else {
          $panic();
        }
      }
      return pos;
    } else {
      return $panic();
    }
  }
  function _M0MPC16string6String26unsafe__exact__end__offset(self, base, lo, end_bound, end) {
    const rel_lo = lo - base | 0;
    const len = end_bound - base | 0;
    if (end >= rel_lo && end <= len) {
      const pos = base + end | 0;
      if (end > rel_lo && end < len) {
        const _p$3 = self.charCodeAt(pos);
        if (!(_p$3 >= 56320 && _p$3 <= 57343)) {
        } else {
          $panic();
        }
      }
      return pos;
    } else {
      return $panic();
    }
  }
  function _M0MPC16string6String31offset__of__nth__char__backward(self, n, start_offset, end_offset) {
    let _tmp = end_offset;
    let _tmp$2 = 0;
    while (true) {
      const utf16_offset = _tmp;
      const char_count = _tmp$2;
      if ((utf16_offset - 1 | 0) >= start_offset && char_count < n) {
        const c = self.charCodeAt(utf16_offset - 1 | 0);
        if (c >= 56320 && c <= 57343) {
          _tmp = utf16_offset - 2 | 0;
          _tmp$2 = char_count + 1 | 0;
          continue;
        } else {
          _tmp = utf16_offset - 1 | 0;
          _tmp$2 = char_count + 1 | 0;
          continue;
        }
      } else {
        return char_count < n || utf16_offset < start_offset ? undefined : utf16_offset;
      }
    }
  }
  function _M0MPC16string6String30offset__of__nth__char__forward(self, n, start_offset, end_offset) {
    if (start_offset >= 0 && start_offset <= end_offset) {
      let _tmp = start_offset;
      let _tmp$2 = 0;
      while (true) {
        const utf16_offset = _tmp;
        const char_count = _tmp$2;
        if (utf16_offset < end_offset && char_count < n) {
          const c = self.charCodeAt(utf16_offset);
          if (c >= 55296 && c <= 56319) {
            _tmp = utf16_offset + 2 | 0;
            _tmp$2 = char_count + 1 | 0;
            continue;
          } else {
            _tmp = utf16_offset + 1 | 0;
            _tmp$2 = char_count + 1 | 0;
            continue;
          }
        } else {
          return char_count < n || utf16_offset >= end_offset ? undefined : utf16_offset;
        }
      }
    } else {
      return $panic("Invalid start index");
    }
  }
  function _M0MPC16string6String29offset__of__nth__char_2einner(self, i, start, end) {
    let end$2;
    if (end === undefined) {
      end$2 = self.length;
    } else {
      const _Some = end;
      end$2 = _Some;
    }
    return i >= 0 ? _M0MPC16string6String30offset__of__nth__char__forward(self, i, start, end$2) : i < (start - end$2 | 0) ? undefined : _M0MPC16string6String31offset__of__nth__char__backward(self, -i | 0, start, end$2);
  }
  function _M0IPB13StringBuilderPB6Logger11write__view(self, str) {
    self.val = `${self.val}${_M0MPC16string10StringView9to__owned(str)}`;
  }
  function _M0IPC16string6StringPB4Show10to__string(self) {
    return self;
  }
  function _M0MPC16string6String6repeat(self, n) {
    if (n < 0) {
      return $panic("negative repeat count");
    } else {
      if (n === 0) {
        return "";
      } else {
        if (n === 1) {
          return self;
        } else {
          const len = self.length;
          const total = Math.imul(len, n) | 0;
          if (len === 0 || (total / n | 0) === len) {
            const buf = _M0MPB13StringBuilder21StringBuilder_2einner(total);
            const str = self;
            let _tmp = 0;
            while (true) {
              const _ = _tmp;
              if (_ < n) {
                buf.val = `${buf.val}${str}`;
                _tmp = _ + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            return buf.val;
          } else {
            return $panic("repeat result too large");
          }
        }
      }
    }
  }
  function _M0MPC16string10StringView11has__suffix(self, str) {
    const self_len = self.end - self.start | 0;
    const str_len = str.end - str.start | 0;
    if (str_len <= self_len) {
      const start = self_len - str_len | 0;
      return str_len === 0 || self.str.charCodeAt(self.start + start | 0) === str.str.charCodeAt(str.start) ? _M0MPC16string6String20unsafe__range__equal(self.str, self.start + start | 0, str.str, str.start, str_len) : false;
    } else {
      return false;
    }
  }
  function _M0MPC16string6String11has__suffix(self, str) {
    return _M0MPC16string10StringView11has__suffix(new _M0TPC16string10StringView(self, 0, self.length), str);
  }
  function _M0MPC16string10StringView13strip__suffix(self, suffix) {
    const self_len = self.end - self.start | 0;
    const suffix_len = suffix.end - suffix.start | 0;
    return self_len >= suffix_len && _M0IPC16string10StringViewPB2Eq5equal(_M0MPC16string10StringView12unsafe__view(self, self_len - suffix_len | 0, self.end - self.start | 0), suffix) ? _M0MPC16string10StringView12unsafe__view(self, 0, self_len - suffix_len | 0) : undefined;
  }
  function _M0MPC16string6String13strip__suffix(self, suffix) {
    return _M0MPC16string10StringView13strip__suffix(new _M0TPC16string10StringView(self, 0, self.length), suffix);
  }
  function _M0MPC16string10StringView13strip__prefix(self, prefix) {
    const prefix_len = prefix.end - prefix.start | 0;
    return (self.end - self.start | 0) >= prefix_len && _M0IPC16string10StringViewPB2Eq5equal(_M0MPC16string10StringView12unsafe__view(self, 0, prefix_len), prefix) ? _M0MPC16string10StringView12unsafe__view(self, prefix_len, self.end - self.start | 0) : undefined;
  }
  function _M0MPC15array5Array13Array_2einnerGRP214newtype_2dstar17sqlite__changeset6ChangeE(capacity) {
    return capacity >= 0 ? (capacity === 0 ? new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset6ChangeE([], 0) : new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset6ChangeE(new Array(capacity), 0)) : $panic("capacity must be non-negative");
  }
  function _M0FPB23array__growth__capacity(current, len, required) {
    if (required < len) {
      $panic("Array capacity overflow");
    }
    const start = current === 0 ? 8 : current;
    let _tmp = start;
    while (true) {
      const space = _tmp;
      if (space < required) {
        const next = Math.imul(space, 2) | 0;
        if (next <= space) {
          return required;
        }
        _tmp = next;
        continue;
      } else {
        return space;
      }
    }
  }
  function _M0MPC15array5Array8capacityGRPC16string10StringViewE(self) {
    return self.buf.length;
  }
  function _M0MPC15array5Array8capacityGiE(self) {
    return self.buf.length;
  }
  function _M0MPC15array5Array14resize__bufferGRPC16string10StringViewE(self, new_capacity) {
    const old_buf = self.buf;
    self.buf = [];
    const len = self.len;
    const copy_len = len < new_capacity ? len : new_capacity;
    const new_buf = _M0MPB18UninitializedArray23make__and__blit_2einnerGRPC16string10StringViewE(old_buf, new_capacity, copy_len, 0, 0);
    self.buf = new_buf;
  }
  function _M0MPC15array5Array14resize__bufferGiE(self, new_capacity) {
    const old_buf = self.buf;
    self.buf = [];
    const len = self.len;
    const copy_len = len < new_capacity ? len : new_capacity;
    const new_buf = _M0MPB18UninitializedArray23make__and__blit_2einnerGiE(old_buf, new_capacity, copy_len, 0, 0);
    self.buf = new_buf;
  }
  function _M0MPC15array5Array7reallocGRPC16string10StringViewE(self, required) {
    const old_cap = _M0MPC15array5Array8capacityGRPC16string10StringViewE(self);
    const new_cap = _M0FPB23array__growth__capacity(old_cap, self.len, required);
    _M0MPC15array5Array14resize__bufferGRPC16string10StringViewE(self, new_cap);
  }
  function _M0MPC15array5Array7reallocGiE(self, required) {
    const old_cap = _M0MPC15array5Array8capacityGiE(self);
    const new_cap = _M0FPB23array__growth__capacity(old_cap, self.len, required);
    _M0MPC15array5Array14resize__bufferGiE(self, new_cap);
  }
  function _M0MPC15array5Array4pushGRPC16string10StringViewE(self, value) {
    if (self.len === self.buf.length) {
      _M0MPC15array5Array7reallocGRPC16string10StringViewE(self, self.len + 1 | 0);
    }
    const length = self.len;
    self.buf[length] = value;
    self.len = length + 1 | 0;
  }
  function _M0MPC15array5Array4pushGiE(self, value) {
    if (self.len === self.buf.length) {
      _M0MPC15array5Array7reallocGiE(self, self.len + 1 | 0);
    }
    const length = self.len;
    self.buf[length] = value;
    self.len = length + 1 | 0;
  }
  function _M0FPB36string__contains__code__unit__scalar(str, start, end, code) {
    let _tmp = start;
    while (true) {
      const i = _tmp;
      if (i < end) {
        if (str.charCodeAt(i) === code) {
          return true;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return false;
  }
  function _M0FPB28string__contains__code__unit(str, start, end, code) {
    return _M0FPB36string__contains__code__unit__scalar(str, start, end, code);
  }
  function _M0MPC16string10StringView20contains__code__unit(self, code) {
    return _M0FPB28string__contains__code__unit(self.str, self.start, self.end, code);
  }
  function _M0FPB23build__ascii__char__set(chars) {
    let bits0 = 0;
    let bits1 = 0;
    let bits2 = 0;
    let bits3 = 0;
    const _bind$2 = chars.str;
    const _bind$3 = chars.start;
    const _bind$4 = chars.end;
    let _tmp = _bind$3;
    while (true) {
      const _string_index = _tmp;
      if (_string_index < _bind$4) {
        let _decoded_next_string_index;
        let _decoded_char;
        _L: {
          const _bind$5 = _bind$2.charCodeAt(_string_index);
          if (_bind$5 >= 55296 && _bind$5 <= 56319 && (_string_index + 1 | 0) < _bind$4) {
            const _bind$6 = _bind$2.charCodeAt(_string_index + 1 | 0);
            if (_bind$6 >= 56320 && _bind$6 <= 57343) {
              const _tmp$2 = _string_index + 2 | 0;
              const _p$3 = (((Math.imul(_bind$5 - 55296 | 0, 1024) | 0) + _bind$6 | 0) - 56320 | 0) + 65536 | 0;
              _decoded_next_string_index = _tmp$2;
              _decoded_char = _p$3;
              break _L;
            } else {
              const _tmp$2 = _string_index + 1 | 0;
              const _p$3 = _bind$5;
              _decoded_next_string_index = _tmp$2;
              _decoded_char = _p$3;
              break _L;
            }
          } else {
            const _tmp$2 = _string_index + 1 | 0;
            const _p$3 = _bind$5;
            _decoded_next_string_index = _tmp$2;
            _decoded_char = _p$3;
            break _L;
          }
        }
        const code = _decoded_char;
        if (code >>> 0 < 128 >>> 0) {
          const bit = 1 << (code & 31);
          const _bind$5 = code >>> 5 | 0;
          switch (_bind$5) {
            case 0: {
              bits0 = bits0 | bit;
              break;
            }
            case 1: {
              bits1 = bits1 | bit;
              break;
            }
            case 2: {
              bits2 = bits2 | bit;
              break;
            }
            default: {
              bits3 = bits3 | bit;
            }
          }
        } else {
          return undefined;
        }
        _tmp = _decoded_next_string_index;
        continue;
      } else {
        break;
      }
    }
    return { _0: bits0, _1: bits1, _2: bits2, _3: bits3 };
  }
  function _M0FPB26ascii__char__set__contains(bits0, bits1, bits2, bits3, code) {
    if (code >>> 0 < 128 >>> 0) {
      const bit = 1 << (code & 31);
      const _bind$2 = code >>> 5 | 0;
      switch (_bind$2) {
        case 0: {
          return (bits0 & bit) !== 0;
        }
        case 1: {
          return (bits1 & bit) !== 0;
        }
        case 2: {
          return (bits2 & bit) !== 0;
        }
        default: {
          return (bits3 & bit) !== 0;
        }
      }
    } else {
      return false;
    }
  }
  function _M0FPB34string__trim__start__ascii__scalar(str, start, end, bits0, bits1, bits2, bits3) {
    let _tmp = start;
    while (true) {
      const pos = _tmp;
      let _tmp$2;
      if (pos < end) {
        const _p$3 = str.charCodeAt(pos);
        _tmp$2 = _M0FPB26ascii__char__set__contains(bits0, bits1, bits2, bits3, _p$3);
      } else {
        _tmp$2 = false;
      }
      if (_tmp$2) {
        _tmp = pos + 1 | 0;
        continue;
      } else {
        return pos;
      }
    }
  }
  function _M0FPB32string__trim__end__ascii__scalar(str, start, end, bits0, bits1, bits2, bits3) {
    let _tmp = end;
    while (true) {
      const pos = _tmp;
      let _tmp$2;
      if (pos > start) {
        const _p$3 = str.charCodeAt(pos - 1 | 0);
        _tmp$2 = _M0FPB26ascii__char__set__contains(bits0, bits1, bits2, bits3, _p$3);
      } else {
        _tmp$2 = false;
      }
      if (_tmp$2) {
        _tmp = pos - 1 | 0;
        continue;
      } else {
        return pos;
      }
    }
  }
  function _M0FPB26string__trim__start__ascii(str, start, end, _chars, bits0, bits1, bits2, bits3) {
    return _M0FPB34string__trim__start__ascii__scalar(str, start, end, bits0, bits1, bits2, bits3);
  }
  function _M0FPB24string__trim__end__ascii(str, start, end, _chars, bits0, bits1, bits2, bits3) {
    return _M0FPB32string__trim__end__ascii__scalar(str, start, end, bits0, bits1, bits2, bits3);
  }
  function _M0MPC16string10StringView14contains__char(self, c) {
    const len = self.end - self.start | 0;
    if (len > 0) {
      const c$2 = c;
      if (c$2 >= 0 && c$2 <= 65535) {
        return _M0MPC16string10StringView20contains__code__unit(self, c$2 & 65535);
      } else {
        if (c$2 < 0) {
          return false;
        } else {
          if (len >= 2) {
            const adj = c$2 - 65536 | 0;
            const high = 55296 + (adj >> 10) | 0;
            if (high <= 65535) {
              const high$2 = high & 65535;
              const low = (56320 + (adj & 1023) | 0) & 65535;
              let _tmp = 0;
              while (true) {
                const i = _tmp;
                if (i < (len - 1 | 0)) {
                  if (self.str.charCodeAt(self.start + i | 0) === high$2) {
                    if (self.str.charCodeAt(self.start + (i + 1 | 0) | 0) === low) {
                      return true;
                    }
                    _tmp = i + 2 | 0;
                    continue;
                  }
                  _tmp = i + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
            } else {
              return false;
            }
          } else {
            return false;
          }
        }
      }
      return false;
    } else {
      return false;
    }
  }
  function _M0MPC16string10StringView24trim__start__with__chars(self, chars) {
    let _tmp = self;
    while (true) {
      const x = _tmp;
      if ((x.end - x.start | 0) === 0) {
        return x;
      } else {
        const _c = _M0MPC16string6String16unsafe__char__at(x.str, _M0MPC16string6String29offset__of__nth__char_2einner(x.str, 0, x.start, x.end));
        const _tmp$2 = x.str;
        const _bind$2 = _M0MPC16string6String29offset__of__nth__char_2einner(x.str, 1, x.start, x.end);
        let _tmp$3;
        if (_bind$2 === undefined) {
          _tmp$3 = x.end;
        } else {
          const _Some = _bind$2;
          _tmp$3 = _Some;
        }
        const _x = new _M0TPC16string10StringView(_tmp$2, _tmp$3, x.end);
        if (_M0MPC16string10StringView14contains__char(chars, _c)) {
          _tmp = _x;
          continue;
        } else {
          return x;
        }
      }
    }
  }
  function _M0MPC16string10StringView22trim__end__with__chars(self, chars) {
    let _tmp = self;
    while (true) {
      const x = _tmp;
      if ((x.end - x.start | 0) === 0) {
        return x;
      } else {
        const _c = _M0MPC16string6String16unsafe__char__at(x.str, _M0MPC16string6String29offset__of__nth__char_2einner(x.str, -1, x.start, x.end));
        const _x = new _M0TPC16string10StringView(x.str, x.start, _M0MPC16string6String29offset__of__nth__char_2einner(x.str, -1, x.start, x.end));
        if (_M0MPC16string10StringView14contains__char(chars, _c)) {
          _tmp = _x;
          continue;
        } else {
          return x;
        }
      }
    }
  }
  function _M0MPC16string10StringView12trim_2einner(self, chars) {
    const _bind$2 = _M0FPB23build__ascii__char__set(chars);
    if (_bind$2 === undefined) {
      return _M0MPC16string10StringView22trim__end__with__chars(_M0MPC16string10StringView24trim__start__with__chars(self, chars), chars);
    } else {
      const _Some = _bind$2;
      const _x = _Some;
      const _bits0 = _x._0;
      const _bits1 = _x._1;
      const _bits2 = _x._2;
      const _bits3 = _x._3;
      const start = _M0FPB26string__trim__start__ascii(self.str, self.start, self.end, chars, _bits0, _bits1, _bits2, _bits3);
      const end = _M0FPB24string__trim__end__ascii(self.str, start, self.end, chars, _bits0, _bits1, _bits2, _bits3);
      return new _M0TPC16string10StringView(self.str, start, end);
    }
  }
  function _M0MPC16string6String12trim_2einner(self, chars) {
    return _M0MPC16string10StringView12trim_2einner(new _M0TPC16string10StringView(self, 0, self.length), chars);
  }
  function _M0MPC16string6String4trim(self, chars$46$opt) {
    let chars;
    if (chars$46$opt === undefined) {
      chars = _M0MPC16string6String4trimN6recordS1066;
    } else {
      const _Some = chars$46$opt;
      chars = _Some;
    }
    return _M0MPC16string6String12trim_2einner(self, chars);
  }
  function _M0IPC14char4CharPB4Show10to__string(self) {
    return String.fromCodePoint(self);
  }
  function _M0IPC16string6StringPB12ToStringView16to__string__view(self) {
    return new _M0TPC16string10StringView(self, 0, self.length);
  }
  function _M0FPB19join__string__viewsGRPC16string10StringViewE(parts, separator) {
    if ((parts.end - parts.start | 0) === 0) {
      return "";
    } else {
      if ((parts.end - parts.start | 0) === 1) {
        const _one = parts.buf[parts.start];
        return _M0MPC16string10StringView9to__owned(_one);
      } else {
        const _first = parts.buf[parts.start];
        const _x_buf = parts.buf;
        const _x_start = 1 + parts.start | 0;
        const _x_end = parts.end;
        const separator$2 = _M0MPC16string10StringView9to__owned(separator);
        let result = _M0MPC16string10StringView9to__owned(_first);
        const _bind$2 = _x_end - _x_start | 0;
        let _tmp = 0;
        while (true) {
          const _ = _tmp;
          if (_ < _bind$2) {
            const part = _x_buf[_x_start + _ | 0];
            result = `${result}${separator$2}`;
            result = `${result}${_M0MPC16string10StringView9to__owned(part)}`;
            _tmp = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        return result;
      }
    }
  }
  function _M0FPB19join__string__viewsGsE(parts, separator) {
    if ((parts.end - parts.start | 0) === 0) {
      return "";
    } else {
      if ((parts.end - parts.start | 0) === 1) {
        const _one = parts.buf[parts.start];
        return _M0MPC16string10StringView9to__owned(_M0IPC16string6StringPB12ToStringView16to__string__view(_one));
      } else {
        const _first = parts.buf[parts.start];
        const _x_buf = parts.buf;
        const _x_start = 1 + parts.start | 0;
        const _x_end = parts.end;
        const separator$2 = _M0MPC16string10StringView9to__owned(separator);
        let result = _M0MPC16string10StringView9to__owned(_M0IPC16string6StringPB12ToStringView16to__string__view(_first));
        const _bind$2 = _x_end - _x_start | 0;
        let _tmp = 0;
        while (true) {
          const _ = _tmp;
          if (_ < _bind$2) {
            const part = _x_buf[_x_start + _ | 0];
            result = `${result}${separator$2}`;
            result = `${result}${_M0MPC16string10StringView9to__owned(_M0IPC16string6StringPB12ToStringView16to__string__view(part))}`;
            _tmp = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        return result;
      }
    }
  }
  function _M0MPC14byte4Byte10to__uint64(self) {
    return BigInt.asUintN(64, BigInt(self >>> 0));
  }
  function _M0IPC13int3IntPB4Show10to__string(self) {
    return _M0MPC13int3Int18to__string_2einner(self, 10);
  }
  function _M0IPC15int645Int64PB4Show10to__string(self) {
    return _M0MPC15int645Int6418to__string_2einner(self, 10);
  }
  function _M0MPC15array9ArrayView4iterGsE(self) {
    const i = new _M0TPB8MutLocalGiE(0);
    const len = self.end - self.start | 0;
    return _M0MPB4Iter4IterGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(() => {
      if (i.val < len) {
        const elem = self.buf[self.start + i.val | 0];
        i.val = i.val + 1 | 0;
        return elem;
      } else {
        return undefined;
      }
    }, len);
  }
  function _M0MPC15array5Array4iterGsE(self) {
    return _M0MPC15array9ArrayView4iterGsE(new _M0TPB9ArrayViewGsE(self.buf, 0, self.len));
  }
  function _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(len) {
    return new _M0TPB5ArrayGRPC15debug13ContentParensE(new Array(len), len);
  }
  function _M0MPC15array5Array20unsafe__make__uninitGiE(len) {
    return new _M0TPB5ArrayGiE(new Array(len), len);
  }
  function _M0MPC15array5Array20unsafe__make__uninitGbE(len) {
    return new _M0TPB5ArrayGbE(new Array(len), len);
  }
  function _M0MPC15array9ArrayView4joinGRPC16string10StringViewE(self, separator) {
    return _M0FPB19join__string__viewsGRPC16string10StringViewE(self, separator);
  }
  function _M0MPC15array9ArrayView4joinGsE(self, separator) {
    return _M0FPB19join__string__viewsGsE(self, separator);
  }
  function _M0IPC16option6OptionPB2Eq5equalGRP214newtype_2dstar17sqlite__changeset6FormatE(self, other) {
    if (self === undefined) {
      return other === undefined;
    } else {
      const _Some = self;
      const _x = _Some;
      if (other === undefined) {
        return false;
      } else {
        const _Some$2 = other;
        const _y = _Some$2;
        return _M0IP214newtype_2dstar17sqlite__changeset6FormatPB2Eq5equal(_x, _y);
      }
    }
  }
  function _M0IPC16option6OptionPB2Eq5equalGzE(self, other) {
    if (self === undefined) {
      return other === undefined;
    } else {
      const _Some = self;
      const _x = _Some;
      if (other === undefined) {
        return false;
      } else {
        const _Some$2 = other;
        const _y = _Some$2;
        return $bytes_equal(_x, _y);
      }
    }
  }
  function _M0MPC16option6Option10unwrap__orGRP214newtype_2dstar17sqlite__changeset6FormatE(self, default$$) {
    if (self === undefined) {
      return default$$;
    } else {
      const _Some = self;
      const _t = _Some;
      return _t;
    }
  }
  function _M0MPC16option6Option10unwrap__orGRPC16string10StringViewE(self, default$$) {
    if (self === undefined) {
      return default$$;
    } else {
      const _Some = self;
      const _t = _Some;
      return _t;
    }
  }
  function _M0MPC16option6Option10unwrap__orGiE(self, default$$) {
    if (self === undefined) {
      return default$$;
    } else {
      const _Some = self;
      const _t = _Some;
      return _t;
    }
  }
  function _M0MPC16option6Option3mapGUiiEiE(self, f) {
    if (self === undefined) {
      return undefined;
    } else {
      const _Some = self;
      const _t = _Some;
      return f(_t);
    }
  }
  function _M0MPC15array5Array31unsafe__make__and__blit_2einnerGsE(src, allocate_len, len, src_offset, dst_offset) {
    return new _M0TPB5ArrayGsE(_M0MPB18UninitializedArray23make__and__blit_2einnerGRPC16string10StringViewE(src, allocate_len, len, src_offset, dst_offset), allocate_len);
  }
  function _M0FPB21calc__grow__threshold(capacity) {
    return (Math.imul(capacity / 16 | 0, 13) | 0) + ((Math.imul(capacity % 16 | 0, 13) | 0) / 16 | 0) | 0;
  }
  function _M0MPC13int3Int20next__power__of__two(self) {
    if (self >= 0) {
      if (self <= 1) {
        return 1;
      }
      if (self > 1073741824) {
        return 1073741824;
      }
      return (2147483647 >> (Math.clz32(self - 1 | 0) - 1 | 0)) + 1 | 0;
    } else {
      return $panic();
    }
  }
  function _M0FPB8new__mapGsRPC14json4JsonE(capacity) {
    const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
    const _bind$2 = capacity$2 - 1 | 0;
    const _bind$3 = _M0FPB21calc__grow__threshold(capacity$2);
    const _bind$4 = $make_array_len_and_init(capacity$2, undefined);
    const _bind$5 = undefined;
    return new _M0TPB3MapGsRPC14json4JsonE(_bind$4, 0, capacity$2, _bind$2, _bind$3, _bind$5, -1);
  }
  function _M0FPB8new__mapGziE(capacity) {
    const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
    const _bind$2 = capacity$2 - 1 | 0;
    const _bind$3 = _M0FPB21calc__grow__threshold(capacity$2);
    const _bind$4 = $make_array_len_and_init(capacity$2, undefined);
    const _bind$5 = undefined;
    return new _M0TPB3MapGziE(_bind$4, 0, capacity$2, _bind$2, _bind$3, _bind$5, -1);
  }
  function _M0FPB8new__mapGzOiE(capacity) {
    const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
    const _bind$2 = capacity$2 - 1 | 0;
    const _bind$3 = _M0FPB21calc__grow__threshold(capacity$2);
    const _bind$4 = $make_array_len_and_init(capacity$2, undefined);
    const _bind$5 = undefined;
    return new _M0TPB3MapGzOiE(_bind$4, 0, capacity$2, _bind$2, _bind$3, _bind$5, -1);
  }
  function _M0FPB8new__mapGzbE(capacity) {
    const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
    const _bind$2 = capacity$2 - 1 | 0;
    const _bind$3 = _M0FPB21calc__grow__threshold(capacity$2);
    const _bind$4 = $make_array_len_and_init(capacity$2, undefined);
    const _bind$5 = undefined;
    return new _M0TPB3MapGzbE(_bind$4, 0, capacity$2, _bind$2, _bind$3, _bind$5, -1);
  }
  function _M0FPB8new__mapGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(capacity) {
    const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
    const _bind$2 = capacity$2 - 1 | 0;
    const _bind$3 = _M0FPB21calc__grow__threshold(capacity$2);
    const _bind$4 = $make_array_len_and_init(capacity$2, undefined);
    const _bind$5 = undefined;
    return new _M0TPB3MapGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(_bind$4, 0, capacity$2, _bind$2, _bind$3, _bind$5, -1);
  }
  function _M0FPB8new__mapGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(capacity) {
    const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
    const _bind$2 = capacity$2 - 1 | 0;
    const _bind$3 = _M0FPB21calc__grow__threshold(capacity$2);
    const _bind$4 = $make_array_len_and_init(capacity$2, undefined);
    const _bind$5 = undefined;
    return new _M0TPB3MapGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(_bind$4, 0, capacity$2, _bind$2, _bind$3, _bind$5, -1);
  }
  function _M0FPB21capacity__for__length(length) {
    if (length <= _M0FPB21calc__grow__threshold(1073741824)) {
      let capacity = _M0MPC13int3Int20next__power__of__two(length);
      if (length > _M0FPB21calc__grow__threshold(capacity)) {
        capacity = Math.imul(capacity, 2) | 0;
      }
      return capacity;
    } else {
      return $panic("Map capacity overflow");
    }
  }
  function _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry) {
    const _bind$2 = self.tail;
    if (_bind$2 === -1) {
      self.head = entry;
    } else {
      const _tmp = self.entries;
      const _p$3 = _bind$2 >>> 0 < _tmp.length ? _tmp[_bind$2] : $oob();
      let _tmp$2;
      if (_p$3 === undefined) {
        _tmp$2 = $panic();
      } else {
        const _p$4 = _p$3;
        _tmp$2 = _p$4;
      }
      _tmp$2.next = entry;
    }
    self.tail = idx;
    self.entries[idx] = entry;
    self.size = self.size + 1 | 0;
  }
  function _M0MPB3Map20add__entry__to__tailGziE(self, idx, entry) {
    const _bind$2 = self.tail;
    if (_bind$2 === -1) {
      self.head = entry;
    } else {
      const _tmp = self.entries;
      const _p$3 = _bind$2 >>> 0 < _tmp.length ? _tmp[_bind$2] : $oob();
      let _tmp$2;
      if (_p$3 === undefined) {
        _tmp$2 = $panic();
      } else {
        const _p$4 = _p$3;
        _tmp$2 = _p$4;
      }
      _tmp$2.next = entry;
    }
    self.tail = idx;
    self.entries[idx] = entry;
    self.size = self.size + 1 | 0;
  }
  function _M0MPB3Map20add__entry__to__tailGzOiE(self, idx, entry) {
    const _bind$2 = self.tail;
    if (_bind$2 === -1) {
      self.head = entry;
    } else {
      const _tmp = self.entries;
      const _p$3 = _bind$2 >>> 0 < _tmp.length ? _tmp[_bind$2] : $oob();
      let _tmp$2;
      if (_p$3 === undefined) {
        _tmp$2 = $panic();
      } else {
        const _p$4 = _p$3;
        _tmp$2 = _p$4;
      }
      _tmp$2.next = entry;
    }
    self.tail = idx;
    self.entries[idx] = entry;
    self.size = self.size + 1 | 0;
  }
  function _M0MPB3Map20add__entry__to__tailGzbE(self, idx, entry) {
    const _bind$2 = self.tail;
    if (_bind$2 === -1) {
      self.head = entry;
    } else {
      const _tmp = self.entries;
      const _p$3 = _bind$2 >>> 0 < _tmp.length ? _tmp[_bind$2] : $oob();
      let _tmp$2;
      if (_p$3 === undefined) {
        _tmp$2 = $panic();
      } else {
        const _p$4 = _p$3;
        _tmp$2 = _p$4;
      }
      _tmp$2.next = entry;
    }
    self.tail = idx;
    self.entries[idx] = entry;
    self.size = self.size + 1 | 0;
  }
  function _M0MPB3Map20add__entry__to__tailGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, entry) {
    const _bind$2 = self.tail;
    if (_bind$2 === -1) {
      self.head = entry;
    } else {
      const _tmp = self.entries;
      const _p$3 = _bind$2 >>> 0 < _tmp.length ? _tmp[_bind$2] : $oob();
      let _tmp$2;
      if (_p$3 === undefined) {
        _tmp$2 = $panic();
      } else {
        const _p$4 = _p$3;
        _tmp$2 = _p$4;
      }
      _tmp$2.next = entry;
    }
    self.tail = idx;
    self.entries[idx] = entry;
    self.size = self.size + 1 | 0;
  }
  function _M0MPB3Map20add__entry__to__tailGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, entry) {
    const _bind$2 = self.tail;
    if (_bind$2 === -1) {
      self.head = entry;
    } else {
      const _tmp = self.entries;
      const _p$3 = _bind$2 >>> 0 < _tmp.length ? _tmp[_bind$2] : $oob();
      let _tmp$2;
      if (_p$3 === undefined) {
        _tmp$2 = $panic();
      } else {
        const _p$4 = _p$3;
        _tmp$2 = _p$4;
      }
      _tmp$2.next = entry;
    }
    self.tail = idx;
    self.entries[idx] = entry;
    self.size = self.size + 1 | 0;
  }
  function _M0MPB3Map10set__entryGsRPC14json4JsonE(self, entry, new_idx) {
    const _bind$2 = entry.next;
    if (_bind$2 === undefined) {
      self.tail = new_idx;
    } else {
      const _Some = _bind$2;
      const _next = _Some;
      _next.prev = new_idx;
    }
    self.entries[new_idx] = entry;
  }
  function _M0MPB3Map10set__entryGziE(self, entry, new_idx) {
    const _bind$2 = entry.next;
    if (_bind$2 === undefined) {
      self.tail = new_idx;
    } else {
      const _Some = _bind$2;
      const _next = _Some;
      _next.prev = new_idx;
    }
    self.entries[new_idx] = entry;
  }
  function _M0MPB3Map10set__entryGzOiE(self, entry, new_idx) {
    const _bind$2 = entry.next;
    if (_bind$2 === undefined) {
      self.tail = new_idx;
    } else {
      const _Some = _bind$2;
      const _next = _Some;
      _next.prev = new_idx;
    }
    self.entries[new_idx] = entry;
  }
  function _M0MPB3Map10set__entryGzbE(self, entry, new_idx) {
    const _bind$2 = entry.next;
    if (_bind$2 === undefined) {
      self.tail = new_idx;
    } else {
      const _Some = _bind$2;
      const _next = _Some;
      _next.prev = new_idx;
    }
    self.entries[new_idx] = entry;
  }
  function _M0MPB3Map10set__entryGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, entry, new_idx) {
    const _bind$2 = entry.next;
    if (_bind$2 === undefined) {
      self.tail = new_idx;
    } else {
      const _Some = _bind$2;
      const _next = _Some;
      _next.prev = new_idx;
    }
    self.entries[new_idx] = entry;
  }
  function _M0MPB3Map10set__entryGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, entry, new_idx) {
    const _bind$2 = entry.next;
    if (_bind$2 === undefined) {
      self.tail = new_idx;
    } else {
      const _Some = _bind$2;
      const _next = _Some;
      _next.prev = new_idx;
    }
    self.entries[new_idx] = entry;
  }
  function _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, entry) {
    let _tmp = entry.psl + 1 | 0;
    let _tmp$2 = idx + 1 & self.capacity_mask;
    let _tmp$3 = entry;
    while (true) {
      const psl = _tmp;
      const idx$2 = _tmp$2;
      const entry$2 = _tmp$3;
      const _bind$2 = self.entries[idx$2];
      if (_bind$2 === undefined) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGsRPC14json4JsonE(self, entry$2, idx$2);
        return;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (psl > _curr_entry.psl) {
          entry$2.psl = psl;
          _M0MPB3Map10set__entryGsRPC14json4JsonE(self, entry$2, idx$2);
          _tmp = _curr_entry.psl + 1 | 0;
          _tmp$2 = idx$2 + 1 & self.capacity_mask;
          _tmp$3 = _curr_entry;
          continue;
        } else {
          _tmp = psl + 1 | 0;
          _tmp$2 = idx$2 + 1 & self.capacity_mask;
          continue;
        }
      }
    }
  }
  function _M0MPB3Map10push__awayGziE(self, idx, entry) {
    let _tmp = entry.psl + 1 | 0;
    let _tmp$2 = idx + 1 & self.capacity_mask;
    let _tmp$3 = entry;
    while (true) {
      const psl = _tmp;
      const idx$2 = _tmp$2;
      const entry$2 = _tmp$3;
      const _bind$2 = self.entries[idx$2];
      if (_bind$2 === undefined) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGziE(self, entry$2, idx$2);
        return;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (psl > _curr_entry.psl) {
          entry$2.psl = psl;
          _M0MPB3Map10set__entryGziE(self, entry$2, idx$2);
          _tmp = _curr_entry.psl + 1 | 0;
          _tmp$2 = idx$2 + 1 & self.capacity_mask;
          _tmp$3 = _curr_entry;
          continue;
        } else {
          _tmp = psl + 1 | 0;
          _tmp$2 = idx$2 + 1 & self.capacity_mask;
          continue;
        }
      }
    }
  }
  function _M0MPB3Map10push__awayGzOiE(self, idx, entry) {
    let _tmp = entry.psl + 1 | 0;
    let _tmp$2 = idx + 1 & self.capacity_mask;
    let _tmp$3 = entry;
    while (true) {
      const psl = _tmp;
      const idx$2 = _tmp$2;
      const entry$2 = _tmp$3;
      const _bind$2 = self.entries[idx$2];
      if (_bind$2 === undefined) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGzOiE(self, entry$2, idx$2);
        return;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (psl > _curr_entry.psl) {
          entry$2.psl = psl;
          _M0MPB3Map10set__entryGzOiE(self, entry$2, idx$2);
          _tmp = _curr_entry.psl + 1 | 0;
          _tmp$2 = idx$2 + 1 & self.capacity_mask;
          _tmp$3 = _curr_entry;
          continue;
        } else {
          _tmp = psl + 1 | 0;
          _tmp$2 = idx$2 + 1 & self.capacity_mask;
          continue;
        }
      }
    }
  }
  function _M0MPB3Map10push__awayGzbE(self, idx, entry) {
    let _tmp = entry.psl + 1 | 0;
    let _tmp$2 = idx + 1 & self.capacity_mask;
    let _tmp$3 = entry;
    while (true) {
      const psl = _tmp;
      const idx$2 = _tmp$2;
      const entry$2 = _tmp$3;
      const _bind$2 = self.entries[idx$2];
      if (_bind$2 === undefined) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGzbE(self, entry$2, idx$2);
        return;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (psl > _curr_entry.psl) {
          entry$2.psl = psl;
          _M0MPB3Map10set__entryGzbE(self, entry$2, idx$2);
          _tmp = _curr_entry.psl + 1 | 0;
          _tmp$2 = idx$2 + 1 & self.capacity_mask;
          _tmp$3 = _curr_entry;
          continue;
        } else {
          _tmp = psl + 1 | 0;
          _tmp$2 = idx$2 + 1 & self.capacity_mask;
          continue;
        }
      }
    }
  }
  function _M0MPB3Map10push__awayGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, entry) {
    let _tmp = entry.psl + 1 | 0;
    let _tmp$2 = idx + 1 & self.capacity_mask;
    let _tmp$3 = entry;
    while (true) {
      const psl = _tmp;
      const idx$2 = _tmp$2;
      const entry$2 = _tmp$3;
      const _bind$2 = self.entries[idx$2];
      if (_bind$2 === undefined) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, entry$2, idx$2);
        return;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (psl > _curr_entry.psl) {
          entry$2.psl = psl;
          _M0MPB3Map10set__entryGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, entry$2, idx$2);
          _tmp = _curr_entry.psl + 1 | 0;
          _tmp$2 = idx$2 + 1 & self.capacity_mask;
          _tmp$3 = _curr_entry;
          continue;
        } else {
          _tmp = psl + 1 | 0;
          _tmp$2 = idx$2 + 1 & self.capacity_mask;
          continue;
        }
      }
    }
  }
  function _M0MPB3Map10push__awayGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, entry) {
    let _tmp = entry.psl + 1 | 0;
    let _tmp$2 = idx + 1 & self.capacity_mask;
    let _tmp$3 = entry;
    while (true) {
      const psl = _tmp;
      const idx$2 = _tmp$2;
      const entry$2 = _tmp$3;
      const _bind$2 = self.entries[idx$2];
      if (_bind$2 === undefined) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, entry$2, idx$2);
        return;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (psl > _curr_entry.psl) {
          entry$2.psl = psl;
          _M0MPB3Map10set__entryGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, entry$2, idx$2);
          _tmp = _curr_entry.psl + 1 | 0;
          _tmp$2 = idx$2 + 1 & self.capacity_mask;
          _tmp$3 = _curr_entry;
          continue;
        } else {
          _tmp = psl + 1 | 0;
          _tmp$2 = idx$2 + 1 & self.capacity_mask;
          continue;
        }
      }
    }
  }
  function _M0MPB3Map20rehash__place__entryGsRPC14json4JsonE(self, outer) {
    const hash = outer.hash;
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, outer);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr = _Some;
        if (psl > _curr.psl) {
          _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, _curr);
          outer.psl = psl;
          outer.prev = self.tail;
          _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, outer);
          return undefined;
        } else {
          _tmp = psl + 1 | 0;
          _tmp$2 = idx + 1 & self.capacity_mask;
          continue;
        }
      }
    }
  }
  function _M0MPB3Map20rehash__place__entryGziE(self, outer) {
    const hash = outer.hash;
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGziE(self, idx, outer);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr = _Some;
        if (psl > _curr.psl) {
          _M0MPB3Map10push__awayGziE(self, idx, _curr);
          outer.psl = psl;
          outer.prev = self.tail;
          _M0MPB3Map20add__entry__to__tailGziE(self, idx, outer);
          return undefined;
        } else {
          _tmp = psl + 1 | 0;
          _tmp$2 = idx + 1 & self.capacity_mask;
          continue;
        }
      }
    }
  }
  function _M0MPB3Map20rehash__place__entryGzOiE(self, outer) {
    const hash = outer.hash;
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGzOiE(self, idx, outer);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr = _Some;
        if (psl > _curr.psl) {
          _M0MPB3Map10push__awayGzOiE(self, idx, _curr);
          outer.psl = psl;
          outer.prev = self.tail;
          _M0MPB3Map20add__entry__to__tailGzOiE(self, idx, outer);
          return undefined;
        } else {
          _tmp = psl + 1 | 0;
          _tmp$2 = idx + 1 & self.capacity_mask;
          continue;
        }
      }
    }
  }
  function _M0MPB3Map20rehash__place__entryGzbE(self, outer) {
    const hash = outer.hash;
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGzbE(self, idx, outer);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr = _Some;
        if (psl > _curr.psl) {
          _M0MPB3Map10push__awayGzbE(self, idx, _curr);
          outer.psl = psl;
          outer.prev = self.tail;
          _M0MPB3Map20add__entry__to__tailGzbE(self, idx, outer);
          return undefined;
        } else {
          _tmp = psl + 1 | 0;
          _tmp$2 = idx + 1 & self.capacity_mask;
          continue;
        }
      }
    }
  }
  function _M0MPB3Map20rehash__place__entryGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, outer) {
    const hash = outer.hash;
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, outer);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr = _Some;
        if (psl > _curr.psl) {
          _M0MPB3Map10push__awayGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, _curr);
          outer.psl = psl;
          outer.prev = self.tail;
          _M0MPB3Map20add__entry__to__tailGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, outer);
          return undefined;
        } else {
          _tmp = psl + 1 | 0;
          _tmp$2 = idx + 1 & self.capacity_mask;
          continue;
        }
      }
    }
  }
  function _M0MPB3Map20rehash__place__entryGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, outer) {
    const hash = outer.hash;
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, outer);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr = _Some;
        if (psl > _curr.psl) {
          _M0MPB3Map10push__awayGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, _curr);
          outer.psl = psl;
          outer.prev = self.tail;
          _M0MPB3Map20add__entry__to__tailGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, outer);
          return undefined;
        } else {
          _tmp = psl + 1 | 0;
          _tmp$2 = idx + 1 & self.capacity_mask;
          continue;
        }
      }
    }
  }
  function _M0MPB3Map4growGsRPC14json4JsonE(self) {
    const old_head = self.head;
    const new_capacity = self.capacity << 1;
    self.entries = $make_array_len_and_init(new_capacity, undefined);
    self.capacity = new_capacity;
    self.capacity_mask = new_capacity - 1 | 0;
    self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
    self.size = 0;
    self.head = undefined;
    self.tail = -1;
    let _tmp = old_head;
    while (true) {
      const x = _tmp;
      if (x === undefined) {
        return;
      } else {
        const _Some = x;
        const _e = _Some;
        const next_in_chain = _e.next;
        _e.next = undefined;
        _M0MPB3Map20rehash__place__entryGsRPC14json4JsonE(self, _e);
        _tmp = next_in_chain;
        continue;
      }
    }
  }
  function _M0MPB3Map4growGziE(self) {
    const old_head = self.head;
    const new_capacity = self.capacity << 1;
    self.entries = $make_array_len_and_init(new_capacity, undefined);
    self.capacity = new_capacity;
    self.capacity_mask = new_capacity - 1 | 0;
    self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
    self.size = 0;
    self.head = undefined;
    self.tail = -1;
    let _tmp = old_head;
    while (true) {
      const x = _tmp;
      if (x === undefined) {
        return;
      } else {
        const _Some = x;
        const _e = _Some;
        const next_in_chain = _e.next;
        _e.next = undefined;
        _M0MPB3Map20rehash__place__entryGziE(self, _e);
        _tmp = next_in_chain;
        continue;
      }
    }
  }
  function _M0MPB3Map4growGzOiE(self) {
    const old_head = self.head;
    const new_capacity = self.capacity << 1;
    self.entries = $make_array_len_and_init(new_capacity, undefined);
    self.capacity = new_capacity;
    self.capacity_mask = new_capacity - 1 | 0;
    self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
    self.size = 0;
    self.head = undefined;
    self.tail = -1;
    let _tmp = old_head;
    while (true) {
      const x = _tmp;
      if (x === undefined) {
        return;
      } else {
        const _Some = x;
        const _e = _Some;
        const next_in_chain = _e.next;
        _e.next = undefined;
        _M0MPB3Map20rehash__place__entryGzOiE(self, _e);
        _tmp = next_in_chain;
        continue;
      }
    }
  }
  function _M0MPB3Map4growGzbE(self) {
    const old_head = self.head;
    const new_capacity = self.capacity << 1;
    self.entries = $make_array_len_and_init(new_capacity, undefined);
    self.capacity = new_capacity;
    self.capacity_mask = new_capacity - 1 | 0;
    self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
    self.size = 0;
    self.head = undefined;
    self.tail = -1;
    let _tmp = old_head;
    while (true) {
      const x = _tmp;
      if (x === undefined) {
        return;
      } else {
        const _Some = x;
        const _e = _Some;
        const next_in_chain = _e.next;
        _e.next = undefined;
        _M0MPB3Map20rehash__place__entryGzbE(self, _e);
        _tmp = next_in_chain;
        continue;
      }
    }
  }
  function _M0MPB3Map4growGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self) {
    const old_head = self.head;
    const new_capacity = self.capacity << 1;
    self.entries = $make_array_len_and_init(new_capacity, undefined);
    self.capacity = new_capacity;
    self.capacity_mask = new_capacity - 1 | 0;
    self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
    self.size = 0;
    self.head = undefined;
    self.tail = -1;
    let _tmp = old_head;
    while (true) {
      const x = _tmp;
      if (x === undefined) {
        return;
      } else {
        const _Some = x;
        const _e = _Some;
        const next_in_chain = _e.next;
        _e.next = undefined;
        _M0MPB3Map20rehash__place__entryGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, _e);
        _tmp = next_in_chain;
        continue;
      }
    }
  }
  function _M0MPB3Map4growGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self) {
    const old_head = self.head;
    const new_capacity = self.capacity << 1;
    self.entries = $make_array_len_and_init(new_capacity, undefined);
    self.capacity = new_capacity;
    self.capacity_mask = new_capacity - 1 | 0;
    self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
    self.size = 0;
    self.head = undefined;
    self.tail = -1;
    let _tmp = old_head;
    while (true) {
      const x = _tmp;
      if (x === undefined) {
        return;
      } else {
        const _Some = x;
        const _e = _Some;
        const next_in_chain = _e.next;
        _e.next = undefined;
        _M0MPB3Map20rehash__place__entryGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, _e);
        _tmp = next_in_chain;
        continue;
      }
    }
  }
  function _M0MPB3Map15set__with__hashGsRPC14json4JsonE(self, key, value, hash) {
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPC14json4JsonE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        const _bind$3 = self.tail;
        const _bind$4 = undefined;
        const entry = new _M0TPB5EntryGsRPC14json4JsonE(_bind$3, _bind$4, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (_curr_entry.hash === hash && _curr_entry.key === key) {
          _curr_entry.value = value;
          return undefined;
        }
        if (psl > _curr_entry.psl) {
          if (self.size >= self.grow_at) {
            _M0MPB3Map4growGsRPC14json4JsonE(self);
            _tmp = 0;
            _tmp$2 = hash & self.capacity_mask;
            continue;
          }
          _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, _curr_entry);
          const _bind$3 = self.tail;
          const _bind$4 = undefined;
          const entry = new _M0TPB5EntryGsRPC14json4JsonE(_bind$3, _bind$4, psl, hash, key, value);
          _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
          return undefined;
        }
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map15set__with__hashGziE(self, key, value, hash) {
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGziE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        const _bind$3 = self.tail;
        const _bind$4 = undefined;
        const entry = new _M0TPB5EntryGziE(_bind$3, _bind$4, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGziE(self, idx, entry);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (_curr_entry.hash === hash && $bytes_equal(_curr_entry.key, key)) {
          _curr_entry.value = value;
          return undefined;
        }
        if (psl > _curr_entry.psl) {
          if (self.size >= self.grow_at) {
            _M0MPB3Map4growGziE(self);
            _tmp = 0;
            _tmp$2 = hash & self.capacity_mask;
            continue;
          }
          _M0MPB3Map10push__awayGziE(self, idx, _curr_entry);
          const _bind$3 = self.tail;
          const _bind$4 = undefined;
          const entry = new _M0TPB5EntryGziE(_bind$3, _bind$4, psl, hash, key, value);
          _M0MPB3Map20add__entry__to__tailGziE(self, idx, entry);
          return undefined;
        }
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map15set__with__hashGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(self, key, value, hash) {
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPC14json4JsonE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        const _bind$3 = self.tail;
        const _bind$4 = undefined;
        const entry = new _M0TPB5EntryGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(_bind$3, _bind$4, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (_curr_entry.hash === hash && $bytes_equal(_curr_entry.key, key)) {
          _curr_entry.value = value;
          return undefined;
        }
        if (psl > _curr_entry.psl) {
          if (self.size >= self.grow_at) {
            _M0MPB3Map4growGsRPC14json4JsonE(self);
            _tmp = 0;
            _tmp$2 = hash & self.capacity_mask;
            continue;
          }
          _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, _curr_entry);
          const _bind$3 = self.tail;
          const _bind$4 = undefined;
          const entry = new _M0TPB5EntryGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(_bind$3, _bind$4, psl, hash, key, value);
          _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
          return undefined;
        }
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map15set__with__hashGzRP214newtype_2dstar17sqlite__changeset9GroupEditE(self, key, value, hash) {
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPC14json4JsonE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        const _bind$3 = self.tail;
        const _bind$4 = undefined;
        const entry = new _M0TPB5EntryGzRP214newtype_2dstar17sqlite__changeset9GroupEditE(_bind$3, _bind$4, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (_curr_entry.hash === hash && $bytes_equal(_curr_entry.key, key)) {
          _curr_entry.value = value;
          return undefined;
        }
        if (psl > _curr_entry.psl) {
          if (self.size >= self.grow_at) {
            _M0MPB3Map4growGsRPC14json4JsonE(self);
            _tmp = 0;
            _tmp$2 = hash & self.capacity_mask;
            continue;
          }
          _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, _curr_entry);
          const _bind$3 = self.tail;
          const _bind$4 = undefined;
          const entry = new _M0TPB5EntryGzRP214newtype_2dstar17sqlite__changeset9GroupEditE(_bind$3, _bind$4, psl, hash, key, value);
          _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
          return undefined;
        }
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map15set__with__hashGzOiE(self, key, value, hash) {
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGzOiE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        const _bind$3 = self.tail;
        const _bind$4 = undefined;
        const entry = new _M0TPB5EntryGzOiE(_bind$3, _bind$4, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGzOiE(self, idx, entry);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (_curr_entry.hash === hash && $bytes_equal(_curr_entry.key, key)) {
          _curr_entry.value = value;
          return undefined;
        }
        if (psl > _curr_entry.psl) {
          if (self.size >= self.grow_at) {
            _M0MPB3Map4growGzOiE(self);
            _tmp = 0;
            _tmp$2 = hash & self.capacity_mask;
            continue;
          }
          _M0MPB3Map10push__awayGzOiE(self, idx, _curr_entry);
          const _bind$3 = self.tail;
          const _bind$4 = undefined;
          const entry = new _M0TPB5EntryGzOiE(_bind$3, _bind$4, psl, hash, key, value);
          _M0MPB3Map20add__entry__to__tailGzOiE(self, idx, entry);
          return undefined;
        }
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map15set__with__hashGzRP214newtype_2dstar17sqlite__changeset10ContendersE(self, key, value, hash) {
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPC14json4JsonE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        const _bind$3 = self.tail;
        const _bind$4 = undefined;
        const entry = new _M0TPB5EntryGzRP214newtype_2dstar17sqlite__changeset10ContendersE(_bind$3, _bind$4, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (_curr_entry.hash === hash && $bytes_equal(_curr_entry.key, key)) {
          _curr_entry.value = value;
          return undefined;
        }
        if (psl > _curr_entry.psl) {
          if (self.size >= self.grow_at) {
            _M0MPB3Map4growGsRPC14json4JsonE(self);
            _tmp = 0;
            _tmp$2 = hash & self.capacity_mask;
            continue;
          }
          _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, _curr_entry);
          const _bind$3 = self.tail;
          const _bind$4 = undefined;
          const entry = new _M0TPB5EntryGzRP214newtype_2dstar17sqlite__changeset10ContendersE(_bind$3, _bind$4, psl, hash, key, value);
          _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
          return undefined;
        }
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map15set__with__hashGzbE(self, key, value, hash) {
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGzbE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        const _bind$3 = self.tail;
        const _bind$4 = undefined;
        const entry = new _M0TPB5EntryGzbE(_bind$3, _bind$4, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGzbE(self, idx, entry);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (_curr_entry.hash === hash && $bytes_equal(_curr_entry.key, key)) {
          _curr_entry.value = value;
          return undefined;
        }
        if (psl > _curr_entry.psl) {
          if (self.size >= self.grow_at) {
            _M0MPB3Map4growGzbE(self);
            _tmp = 0;
            _tmp$2 = hash & self.capacity_mask;
            continue;
          }
          _M0MPB3Map10push__awayGzbE(self, idx, _curr_entry);
          const _bind$3 = self.tail;
          const _bind$4 = undefined;
          const entry = new _M0TPB5EntryGzbE(_bind$3, _bind$4, psl, hash, key, value);
          _M0MPB3Map20add__entry__to__tailGzbE(self, idx, entry);
          return undefined;
        }
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map15set__with__hashGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, key, value, hash) {
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        const _bind$3 = self.tail;
        const _bind$4 = undefined;
        const entry = new _M0TPB5EntryGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(_bind$3, _bind$4, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, entry);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (_curr_entry.hash === hash && _curr_entry.key === key) {
          _curr_entry.value = value;
          return undefined;
        }
        if (psl > _curr_entry.psl) {
          if (self.size >= self.grow_at) {
            _M0MPB3Map4growGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self);
            _tmp = 0;
            _tmp$2 = hash & self.capacity_mask;
            continue;
          }
          _M0MPB3Map10push__awayGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, _curr_entry);
          const _bind$3 = self.tail;
          const _bind$4 = undefined;
          const entry = new _M0TPB5EntryGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(_bind$3, _bind$4, psl, hash, key, value);
          _M0MPB3Map20add__entry__to__tailGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, entry);
          return undefined;
        }
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map15set__with__hashGzRP214newtype_2dstar17sqlite__changeset10GroupTableE(self, key, value, hash) {
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPC14json4JsonE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        const _bind$3 = self.tail;
        const _bind$4 = undefined;
        const entry = new _M0TPB5EntryGzRP214newtype_2dstar17sqlite__changeset10GroupTableE(_bind$3, _bind$4, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (_curr_entry.hash === hash && $bytes_equal(_curr_entry.key, key)) {
          _curr_entry.value = value;
          return undefined;
        }
        if (psl > _curr_entry.psl) {
          if (self.size >= self.grow_at) {
            _M0MPB3Map4growGsRPC14json4JsonE(self);
            _tmp = 0;
            _tmp$2 = hash & self.capacity_mask;
            continue;
          }
          _M0MPB3Map10push__awayGsRPC14json4JsonE(self, idx, _curr_entry);
          const _bind$3 = self.tail;
          const _bind$4 = undefined;
          const entry = new _M0TPB5EntryGzRP214newtype_2dstar17sqlite__changeset10GroupTableE(_bind$3, _bind$4, psl, hash, key, value);
          _M0MPB3Map20add__entry__to__tailGsRPC14json4JsonE(self, idx, entry);
          return undefined;
        }
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map15set__with__hashGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, key, value, hash) {
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const psl = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        const _bind$3 = self.tail;
        const _bind$4 = undefined;
        const entry = new _M0TPB5EntryGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(_bind$3, _bind$4, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, entry);
        return undefined;
      } else {
        const _Some = _bind$2;
        const _curr_entry = _Some;
        if (_curr_entry.hash === hash && _curr_entry.key === key) {
          _curr_entry.value = value;
          return undefined;
        }
        if (psl > _curr_entry.psl) {
          if (self.size >= self.grow_at) {
            _M0MPB3Map4growGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self);
            _tmp = 0;
            _tmp$2 = hash & self.capacity_mask;
            continue;
          }
          _M0MPB3Map10push__awayGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, _curr_entry);
          const _bind$3 = self.tail;
          const _bind$4 = undefined;
          const entry = new _M0TPB5EntryGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(_bind$3, _bind$4, psl, hash, key, value);
          _M0MPB3Map20add__entry__to__tailGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx, entry);
          return undefined;
        }
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map3setGsRPC14json4JsonE(self, key, value) {
    _M0MPB3Map15set__with__hashGsRPC14json4JsonE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
  }
  function _M0MPB3Map3setGziE(self, key, value) {
    _M0MPB3Map15set__with__hashGziE(self, key, value, _M0IP016_24default__implPB4Hash4hashGzE(key));
  }
  function _M0MPB3Map3setGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(self, key, value) {
    _M0MPB3Map15set__with__hashGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(self, key, value, _M0IP016_24default__implPB4Hash4hashGzE(key));
  }
  function _M0MPB3Map3setGzRP214newtype_2dstar17sqlite__changeset9GroupEditE(self, key, value) {
    _M0MPB3Map15set__with__hashGzRP214newtype_2dstar17sqlite__changeset9GroupEditE(self, key, value, _M0IP016_24default__implPB4Hash4hashGzE(key));
  }
  function _M0MPB3Map3setGzOiE(self, key, value) {
    _M0MPB3Map15set__with__hashGzOiE(self, key, value, _M0IP016_24default__implPB4Hash4hashGzE(key));
  }
  function _M0MPB3Map3setGzRP214newtype_2dstar17sqlite__changeset10ContendersE(self, key, value) {
    _M0MPB3Map15set__with__hashGzRP214newtype_2dstar17sqlite__changeset10ContendersE(self, key, value, _M0IP016_24default__implPB4Hash4hashGzE(key));
  }
  function _M0MPB3Map3setGzbE(self, key, value) {
    _M0MPB3Map15set__with__hashGzbE(self, key, value, _M0IP016_24default__implPB4Hash4hashGzE(key));
  }
  function _M0MPB3Map3setGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, key, value) {
    _M0MPB3Map15set__with__hashGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, key, value, _M0IPC13int3IntPB4Hash4hash(key));
  }
  function _M0MPB3Map3setGzRP214newtype_2dstar17sqlite__changeset10GroupTableE(self, key, value) {
    _M0MPB3Map15set__with__hashGzRP214newtype_2dstar17sqlite__changeset10GroupTableE(self, key, value, _M0IP016_24default__implPB4Hash4hashGzE(key));
  }
  function _M0MPB3Map3setGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, key, value) {
    _M0MPB3Map15set__with__hashGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, key, value, _M0IPC13int3IntPB4Hash4hash(key));
  }
  function _M0MPB3Map3MapGsRPC14json4JsonE(arr, capacity) {
    const length = arr.end - arr.start | 0;
    let capacity$2;
    if (capacity === undefined) {
      capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
    } else {
      const _Some = capacity;
      const _capacity = _Some;
      capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
    }
    const m = _M0FPB8new__mapGsRPC14json4JsonE(capacity$2);
    const _bind$2 = arr.end - arr.start | 0;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const e = arr.buf[arr.start + _ | 0];
        _M0MPB3Map3setGsRPC14json4JsonE(m, e._0, e._1);
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return m;
  }
  function _M0MPB3Map3MapGziE(arr, capacity) {
    const length = arr.end - arr.start | 0;
    let capacity$2;
    if (capacity === undefined) {
      capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
    } else {
      const _Some = capacity;
      const _capacity = _Some;
      capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
    }
    const m = _M0FPB8new__mapGziE(capacity$2);
    const _bind$2 = arr.end - arr.start | 0;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const e = arr.buf[arr.start + _ | 0];
        _M0MPB3Map3setGziE(m, e._0, e._1);
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return m;
  }
  function _M0MPB3Map3MapGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(arr, capacity) {
    const length = arr.end - arr.start | 0;
    let capacity$2;
    if (capacity === undefined) {
      capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
    } else {
      const _Some = capacity;
      const _capacity = _Some;
      capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
    }
    const m = _M0FPB8new__mapGsRPC14json4JsonE(capacity$2);
    const _bind$2 = arr.end - arr.start | 0;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const e = arr.buf[arr.start + _ | 0];
        _M0MPB3Map3setGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(m, e._0, e._1);
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return m;
  }
  function _M0MPB3Map3MapGzRP214newtype_2dstar17sqlite__changeset9GroupEditE(arr, capacity) {
    const length = arr.end - arr.start | 0;
    let capacity$2;
    if (capacity === undefined) {
      capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
    } else {
      const _Some = capacity;
      const _capacity = _Some;
      capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
    }
    const m = _M0FPB8new__mapGsRPC14json4JsonE(capacity$2);
    const _bind$2 = arr.end - arr.start | 0;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const e = arr.buf[arr.start + _ | 0];
        _M0MPB3Map3setGzRP214newtype_2dstar17sqlite__changeset9GroupEditE(m, e._0, e._1);
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return m;
  }
  function _M0MPB3Map3MapGzOiE(arr, capacity) {
    const length = arr.end - arr.start | 0;
    let capacity$2;
    if (capacity === undefined) {
      capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
    } else {
      const _Some = capacity;
      const _capacity = _Some;
      capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
    }
    const m = _M0FPB8new__mapGzOiE(capacity$2);
    const _bind$2 = arr.end - arr.start | 0;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const e = arr.buf[arr.start + _ | 0];
        _M0MPB3Map3setGzOiE(m, e._0, e._1);
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return m;
  }
  function _M0MPB3Map3MapGzRP214newtype_2dstar17sqlite__changeset10ContendersE(arr, capacity) {
    const length = arr.end - arr.start | 0;
    let capacity$2;
    if (capacity === undefined) {
      capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
    } else {
      const _Some = capacity;
      const _capacity = _Some;
      capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
    }
    const m = _M0FPB8new__mapGsRPC14json4JsonE(capacity$2);
    const _bind$2 = arr.end - arr.start | 0;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const e = arr.buf[arr.start + _ | 0];
        _M0MPB3Map3setGzRP214newtype_2dstar17sqlite__changeset10ContendersE(m, e._0, e._1);
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return m;
  }
  function _M0MPB3Map3MapGzbE(arr, capacity) {
    const length = arr.end - arr.start | 0;
    let capacity$2;
    if (capacity === undefined) {
      capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
    } else {
      const _Some = capacity;
      const _capacity = _Some;
      capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
    }
    const m = _M0FPB8new__mapGzbE(capacity$2);
    const _bind$2 = arr.end - arr.start | 0;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const e = arr.buf[arr.start + _ | 0];
        _M0MPB3Map3setGzbE(m, e._0, e._1);
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return m;
  }
  function _M0MPB3Map3MapGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(arr, capacity) {
    const length = arr.end - arr.start | 0;
    let capacity$2;
    if (capacity === undefined) {
      capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
    } else {
      const _Some = capacity;
      const _capacity = _Some;
      capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
    }
    const m = _M0FPB8new__mapGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(capacity$2);
    const _bind$2 = arr.end - arr.start | 0;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const e = arr.buf[arr.start + _ | 0];
        _M0MPB3Map3setGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(m, e._0, e._1);
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return m;
  }
  function _M0MPB3Map3MapGzRP214newtype_2dstar17sqlite__changeset10GroupTableE(arr, capacity) {
    const length = arr.end - arr.start | 0;
    let capacity$2;
    if (capacity === undefined) {
      capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
    } else {
      const _Some = capacity;
      const _capacity = _Some;
      capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
    }
    const m = _M0FPB8new__mapGsRPC14json4JsonE(capacity$2);
    const _bind$2 = arr.end - arr.start | 0;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const e = arr.buf[arr.start + _ | 0];
        _M0MPB3Map3setGzRP214newtype_2dstar17sqlite__changeset10GroupTableE(m, e._0, e._1);
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return m;
  }
  function _M0MPB3Map3MapGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(arr, capacity) {
    const length = arr.end - arr.start | 0;
    let capacity$2;
    if (capacity === undefined) {
      capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
    } else {
      const _Some = capacity;
      const _capacity = _Some;
      capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
    }
    const m = _M0FPB8new__mapGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(capacity$2);
    const _bind$2 = arr.end - arr.start | 0;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const e = arr.buf[arr.start + _ | 0];
        _M0MPB3Map3setGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(m, e._0, e._1);
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return m;
  }
  function _M0MPB3Map3getGziE(self, key) {
    const hash = _M0IP016_24default__implPB4Hash4hashGzE(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        return undefined;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && $bytes_equal(_entry.key, key)) {
          return _entry.value;
        }
        if (i > _entry.psl) {
          return undefined;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map3getGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(self, key) {
    const hash = _M0IP016_24default__implPB4Hash4hashGzE(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        return undefined;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && $bytes_equal(_entry.key, key)) {
          return _entry.value;
        }
        if (i > _entry.psl) {
          return undefined;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map3getGzOiE(self, key) {
    const hash = _M0IP016_24default__implPB4Hash4hashGzE(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        return _M0DTPC16option6OptionGOiE4None__;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && $bytes_equal(_entry.key, key)) {
          return new _M0DTPC16option6OptionGOiE4Some(_entry.value);
        }
        if (i > _entry.psl) {
          return _M0DTPC16option6OptionGOiE4None__;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map3getGzRP214newtype_2dstar17sqlite__changeset10ContendersE(self, key) {
    const hash = _M0IP016_24default__implPB4Hash4hashGzE(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        return undefined;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && $bytes_equal(_entry.key, key)) {
          return _entry.value;
        }
        if (i > _entry.psl) {
          return undefined;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map3getGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self, key) {
    const hash = _M0IPC13int3IntPB4Hash4hash(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        return _M0DTPC16option6OptionGORP214newtype_2dstar17sqlite__changeset8GroupRowE4None__;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && _entry.key === key) {
          return new _M0DTPC16option6OptionGORP214newtype_2dstar17sqlite__changeset8GroupRowE4Some(_entry.value);
        }
        if (i > _entry.psl) {
          return _M0DTPC16option6OptionGORP214newtype_2dstar17sqlite__changeset8GroupRowE4None__;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map3getGzRP214newtype_2dstar17sqlite__changeset10GroupTableE(self, key) {
    const hash = _M0IP016_24default__implPB4Hash4hashGzE(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        return undefined;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && $bytes_equal(_entry.key, key)) {
          return _entry.value;
        }
        if (i > _entry.psl) {
          return undefined;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map3getGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, key) {
    const hash = _M0IPC13int3IntPB4Hash4hash(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        return undefined;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && _entry.key === key) {
          return _entry.value;
        }
        if (i > _entry.psl) {
          return undefined;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map2atGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(self, key) {
    const hash = _M0IP016_24default__implPB4Hash4hashGzE(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        $panic();
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && $bytes_equal(_entry.key, key)) {
          return _entry.value;
        }
        if (i <= _entry.psl) {
          _tmp = i + 1 | 0;
          _tmp$2 = idx + 1 & self.capacity_mask;
          continue;
        } else {
          $panic();
        }
      }
      continue;
    }
  }
  function _M0MPB3Map2atGzRP214newtype_2dstar17sqlite__changeset10ContendersE(self, key) {
    const hash = _M0IP016_24default__implPB4Hash4hashGzE(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        $panic();
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && $bytes_equal(_entry.key, key)) {
          return _entry.value;
        }
        if (i <= _entry.psl) {
          _tmp = i + 1 | 0;
          _tmp$2 = idx + 1 & self.capacity_mask;
          continue;
        } else {
          $panic();
        }
      }
      continue;
    }
  }
  function _M0MPB3Map13get__or__initGzRP214newtype_2dstar17sqlite__changeset9GroupEditE(self, key, default$$) {
    const hash = _M0IP016_24default__implPB4Hash4hashGzE(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        break;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && $bytes_equal(_entry.key, key)) {
          return _entry.value;
        }
        if (i > _entry.psl) {
          break;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
    const new_value = default$$();
    _M0MPB3Map15set__with__hashGzRP214newtype_2dstar17sqlite__changeset9GroupEditE(self, key, new_value, hash);
    return new_value;
  }
  function _M0MPB3Map13get__or__initGzRP214newtype_2dstar17sqlite__changeset10ContendersE(self, key, default$$) {
    const hash = _M0IP016_24default__implPB4Hash4hashGzE(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        break;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && $bytes_equal(_entry.key, key)) {
          return _entry.value;
        }
        if (i > _entry.psl) {
          break;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
    const new_value = default$$();
    _M0MPB3Map15set__with__hashGzRP214newtype_2dstar17sqlite__changeset10ContendersE(self, key, new_value, hash);
    return new_value;
  }
  function _M0MPB3Map8containsGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(self, key) {
    const hash = _M0IP016_24default__implPB4Hash4hashGzE(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        return false;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && $bytes_equal(_entry.key, key)) {
          return true;
        }
        if (i > _entry.psl) {
          return false;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map8containsGzbE(self, key) {
    const hash = _M0IP016_24default__implPB4Hash4hashGzE(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        return false;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && $bytes_equal(_entry.key, key)) {
          return true;
        }
        if (i > _entry.psl) {
          return false;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map13remove__entryGziE(self, entry) {
    const _bind$2 = entry.prev;
    if (_bind$2 === -1) {
      self.head = entry.next;
    } else {
      const _tmp = self.entries;
      const _p$3 = _bind$2 >>> 0 < _tmp.length ? _tmp[_bind$2] : $oob();
      let _tmp$2;
      if (_p$3 === undefined) {
        _tmp$2 = $panic();
      } else {
        const _p$4 = _p$3;
        _tmp$2 = _p$4;
      }
      _tmp$2.next = entry.next;
    }
    const _bind$3 = entry.next;
    if (_bind$3 === undefined) {
      self.tail = entry.prev;
      return;
    } else {
      const _Some = _bind$3;
      const _next = _Some;
      _next.prev = entry.prev;
      return;
    }
  }
  function _M0MPB3Map13remove__entryGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, entry) {
    const _bind$2 = entry.prev;
    if (_bind$2 === -1) {
      self.head = entry.next;
    } else {
      const _tmp = self.entries;
      const _p$3 = _bind$2 >>> 0 < _tmp.length ? _tmp[_bind$2] : $oob();
      let _tmp$2;
      if (_p$3 === undefined) {
        _tmp$2 = $panic();
      } else {
        const _p$4 = _p$3;
        _tmp$2 = _p$4;
      }
      _tmp$2.next = entry.next;
    }
    const _bind$3 = entry.next;
    if (_bind$3 === undefined) {
      self.tail = entry.prev;
      return;
    } else {
      const _Some = _bind$3;
      const _next = _Some;
      _next.prev = entry.prev;
      return;
    }
  }
  function _M0MPB3Map11shift__backGziE(self, idx) {
    let _tmp = idx;
    while (true) {
      const cur = _tmp;
      const next = cur + 1 & self.capacity_mask;
      _L: {
        const _bind$2 = self.entries[next];
        if (_bind$2 === undefined) {
          break _L;
        } else {
          const _Some = _bind$2;
          const _x = _Some;
          const _x$2 = _x.psl;
          if (_x$2 === 0) {
            break _L;
          } else {
            _x.psl = _x.psl - 1 | 0;
            _M0MPB3Map10set__entryGziE(self, _x, cur);
            _tmp = next;
            continue;
          }
        }
      }
      self.entries[cur] = undefined;
      return;
    }
  }
  function _M0MPB3Map11shift__backGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx) {
    let _tmp = idx;
    while (true) {
      const cur = _tmp;
      const next = cur + 1 & self.capacity_mask;
      _L: {
        const _bind$2 = self.entries[next];
        if (_bind$2 === undefined) {
          break _L;
        } else {
          const _Some = _bind$2;
          const _x = _Some;
          const _x$2 = _x.psl;
          if (_x$2 === 0) {
            break _L;
          } else {
            _x.psl = _x.psl - 1 | 0;
            _M0MPB3Map10set__entryGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, _x, cur);
            _tmp = next;
            continue;
          }
        }
      }
      self.entries[cur] = undefined;
      return;
    }
  }
  function _M0MPB3Map18remove__with__hashGziE(self, key, hash) {
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        return;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && $bytes_equal(_entry.key, key)) {
          _M0MPB3Map13remove__entryGziE(self, _entry);
          _M0MPB3Map11shift__backGziE(self, idx);
          self.size = self.size - 1 | 0;
          return;
        }
        if (i > _entry.psl) {
          return;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map18remove__with__hashGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, key, hash) {
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        return;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && _entry.key === key) {
          _M0MPB3Map13remove__entryGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, _entry);
          _M0MPB3Map11shift__backGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, idx);
          self.size = self.size - 1 | 0;
          return;
        }
        if (i > _entry.psl) {
          return;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map6removeGziE(self, key) {
    _M0MPB3Map18remove__with__hashGziE(self, key, _M0IP016_24default__implPB4Hash4hashGzE(key));
  }
  function _M0MPB3Map6removeGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, key) {
    _M0MPB3Map18remove__with__hashGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, key, _M0IPC13int3IntPB4Hash4hash(key));
  }
  function _M0MPB3Map16remove__and__getGziE(self, key) {
    const hash = _M0IP016_24default__implPB4Hash4hashGzE(key);
    let _tmp = 0;
    let _tmp$2 = hash & self.capacity_mask;
    while (true) {
      const i = _tmp;
      const idx = _tmp$2;
      const _bind$2 = self.entries[idx];
      if (_bind$2 === undefined) {
        return undefined;
      } else {
        const _Some = _bind$2;
        const _entry = _Some;
        if (_entry.hash === hash && $bytes_equal(_entry.key, key)) {
          _M0MPB3Map13remove__entryGziE(self, _entry);
          _M0MPB3Map11shift__backGziE(self, idx);
          self.size = self.size - 1 | 0;
          return _entry.value;
        }
        if (i > _entry.psl) {
          return undefined;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
  function _M0MPB3Map4iterGsRPC14json4JsonE(self) {
    const curr_entry = new _M0TPB8MutLocalGORPB5EntryGsRPC14json4JsonEE(self.head);
    const len = self.size;
    const remaining = new _M0TPB8MutLocalGiE(len);
    return _M0MPB4Iter4IterGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(() => {
      _L: {
        if (remaining.val > 0) {
          const _bind$2 = curr_entry.val;
          if (_bind$2 === undefined) {
            break _L;
          } else {
            const _Some = _bind$2;
            const _x = _Some;
            const _key = _x.key;
            const _value = _x.value;
            const _next = _x.next;
            curr_entry.val = _next;
            remaining.val = remaining.val - 1 | 0;
            return { _0: _key, _1: _value };
          }
        } else {
          break _L;
        }
      }
      return undefined;
    }, len);
  }
  function _M0MPB3Map4iterGziE(self) {
    const curr_entry = new _M0TPB8MutLocalGORPB5EntryGziEE(self.head);
    const len = self.size;
    const remaining = new _M0TPB8MutLocalGiE(len);
    return _M0MPB4Iter4IterGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(() => {
      _L: {
        if (remaining.val > 0) {
          const _bind$2 = curr_entry.val;
          if (_bind$2 === undefined) {
            break _L;
          } else {
            const _Some = _bind$2;
            const _x = _Some;
            const _key = _x.key;
            const _value = _x.value;
            const _next = _x.next;
            curr_entry.val = _next;
            remaining.val = remaining.val - 1 | 0;
            return { _0: _key, _1: _value };
          }
        } else {
          break _L;
        }
      }
      return undefined;
    }, len);
  }
  function _M0MPB3Map4iterGzOiE(self) {
    const curr_entry = new _M0TPB8MutLocalGORPB5EntryGzOiEE(self.head);
    const len = self.size;
    const remaining = new _M0TPB8MutLocalGiE(len);
    return _M0MPB4Iter4IterGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(() => {
      _L: {
        if (remaining.val > 0) {
          const _bind$2 = curr_entry.val;
          if (_bind$2 === undefined) {
            break _L;
          } else {
            const _Some = _bind$2;
            const _x = _Some;
            const _key = _x.key;
            const _value = _x.value;
            const _next = _x.next;
            curr_entry.val = _next;
            remaining.val = remaining.val - 1 | 0;
            return { _0: _key, _1: _value };
          }
        } else {
          break _L;
        }
      }
      return undefined;
    }, len);
  }
  function _M0MPB3Map4iterGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self) {
    const curr_entry = new _M0TPB8MutLocalGORPB5EntryGiORP214newtype_2dstar17sqlite__changeset8GroupRowEE(self.head);
    const len = self.size;
    const remaining = new _M0TPB8MutLocalGiE(len);
    return _M0MPB4Iter4IterGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(() => {
      _L: {
        if (remaining.val > 0) {
          const _bind$2 = curr_entry.val;
          if (_bind$2 === undefined) {
            break _L;
          } else {
            const _Some = _bind$2;
            const _x = _Some;
            const _key = _x.key;
            const _value = _x.value;
            const _next = _x.next;
            curr_entry.val = _next;
            remaining.val = remaining.val - 1 | 0;
            return { _0: _key, _1: _value };
          }
        } else {
          break _L;
        }
      }
      return undefined;
    }, len);
  }
  function _M0MPB3Map4iterGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self) {
    const curr_entry = new _M0TPB8MutLocalGORPB5EntryGiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(self.head);
    const len = self.size;
    const remaining = new _M0TPB8MutLocalGiE(len);
    return _M0MPB4Iter4IterGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(() => {
      _L: {
        if (remaining.val > 0) {
          const _bind$2 = curr_entry.val;
          if (_bind$2 === undefined) {
            break _L;
          } else {
            const _Some = _bind$2;
            const _x = _Some;
            const _key = _x.key;
            const _value = _x.value;
            const _next = _x.next;
            curr_entry.val = _next;
            remaining.val = remaining.val - 1 | 0;
            return { _0: _key, _1: _value };
          }
        } else {
          break _L;
        }
      }
      return undefined;
    }, len);
  }
  function _M0MPB3Map5iter2GziE(self) {
    return _M0MPB3Map4iterGziE(self);
  }
  function _M0MPB3Map5iter2GzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(self) {
    return _M0MPB3Map4iterGsRPC14json4JsonE(self);
  }
  function _M0MPB3Map5iter2GzOiE(self) {
    return _M0MPB3Map4iterGzOiE(self);
  }
  function _M0MPB3Map5iter2GiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self) {
    return _M0MPB3Map4iterGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self);
  }
  function _M0MPB3Map5iter2GiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self) {
    return _M0MPB3Map4iterGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self);
  }
  function _M0MPC15bytes5Bytes20unsafe__range__equal(self, start, other, other_start, len) {
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < len) {
        if (self[start + i | 0] === other[other_start + i | 0]) {
        } else {
          return false;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return true;
  }
  function _M0MPB5Iter24nextGziE(self) {
    return _M0MPB4Iter4nextGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(self);
  }
  function _M0MPB5Iter24nextGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(self) {
    return _M0MPB4Iter4nextGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(self);
  }
  function _M0MPB5Iter24nextGzOiE(self) {
    return _M0MPB4Iter4nextGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(self);
  }
  function _M0MPB5Iter24nextGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(self) {
    return _M0MPB4Iter4nextGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(self);
  }
  function _M0MPB5Iter24nextGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self) {
    return _M0MPB4Iter4nextGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(self);
  }
  function _M0MPB6Hasher8consume1(self, input) {
    const _p$3 = (self.acc >>> 0) + ((Math.imul(input, 374761393) | 0) >>> 0) | 0;
    self.acc = Math.imul(_p$3 << 11 | (_p$3 >>> 21 | 0), -1640531535) | 0;
  }
  function _M0MPB6Hasher13combine__byte(self, value) {
    _M0MPB6Hasher8consume1(self, value);
  }
  function _M0IPC16string6StringPB4Hash4hash(self) {
    let acc = (_M0FPB4seed >>> 0) + (374761393 >>> 0) | 0;
    const _bind$2 = self.length;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const cu = self.charCodeAt(_);
        acc = (acc >>> 0) + (4 >>> 0) | 0;
        acc = _M0FPB13consume4__acc(acc, cu);
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return _M0FPB13finalize__acc(acc);
  }
  function _M0IPC13int3IntPB4Hash4hash(self) {
    const acc = (((_M0FPB4seed >>> 0) + (374761393 >>> 0) | 0) >>> 0) + (4 >>> 0) | 0;
    return _M0FPB13finalize__acc(_M0FPB13consume4__acc(acc, self));
  }
  function _M0IPC15bytes9BytesViewPB4Hash13hash__combine(self, hasher) {
    const _bind$2 = self.buf;
    const _bind$3 = self.start;
    const _bind$4 = self.end;
    let _tmp = _bind$3;
    while (true) {
      const data_start = _tmp;
      if ((_bind$4 - data_start | 0) >= 4) {
        const _x = _M0MPC15bytes5Bytes24unsafe__read__uint32__le(_bind$2, data_start);
        const _bind$5 = data_start + 4 | 0;
        _M0MPB6Hasher13combine__uint(hasher, _x);
        _tmp = _bind$5;
        continue;
      } else {
        if ((_bind$4 - data_start | 0) >= 1) {
          const _b0 = _bind$2[data_start];
          const _x_start = data_start + 1 | 0;
          _M0MPB6Hasher13combine__byte(hasher, _b0);
          if ((_bind$4 - _x_start | 0) >= 1) {
            const _b1 = _bind$2[_x_start];
            const _x_start$2 = _x_start + 1 | 0;
            _M0MPB6Hasher13combine__byte(hasher, _b1);
            if ((_bind$4 - _x_start$2 | 0) >= 1) {
              const _b2 = _bind$2[_x_start$2];
              _M0MPB6Hasher13combine__byte(hasher, _b2);
            }
          }
        }
        return;
      }
    }
  }
  function _M0MPC15array10FixedArray23unsafe__make__and__blitGyE(src, allocate_len, init, src_offset, dst_offset, blit_len) {
    const dst = $makebytes(allocate_len, init);
    _M0MPC15array10FixedArray12unsafe__blitGyE(dst, dst_offset, src, src_offset, blit_len);
    return dst;
  }
  function _M0MPC15array10FixedArray23make__and__blit_2einnerGyE(src, allocate_len, init, len, src_offset, dst_offset) {
    let _tmp;
    if (allocate_len >= 0) {
      let _tmp$2;
      if (len >= 0) {
        let _tmp$3;
        const _p$3 = src.length;
        if (src_offset >= 0 && src_offset <= (_p$3 - len | 0)) {
          _tmp$3 = dst_offset >= 0 && dst_offset <= (allocate_len - len | 0);
        } else {
          _tmp$3 = false;
        }
        _tmp$2 = _tmp$3;
      } else {
        _tmp$2 = false;
      }
      _tmp = _tmp$2;
    } else {
      _tmp = false;
    }
    if (_tmp) {
      return _M0MPC15array10FixedArray23unsafe__make__and__blitGyE(src, allocate_len, init, src_offset, dst_offset, len);
    } else {
      const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
      const _p$3 = "bounds check failed: allocate_len = ";
      _string_builder.val = `${_string_builder.val}${_p$3}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, allocate_len);
      const _p$4 = ", src_offset = ";
      _string_builder.val = `${_string_builder.val}${_p$4}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, src_offset);
      const _p$5 = ", dst_offset = ";
      _string_builder.val = `${_string_builder.val}${_p$5}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, dst_offset);
      const _p$6 = ", len = ";
      _string_builder.val = `${_string_builder.val}${_p$6}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, len);
      const _p$7 = ", src.length = ";
      _string_builder.val = `${_string_builder.val}${_p$7}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, src.length);
      return $panic(_string_builder.val);
    }
  }
  function _M0IPC16double6DoublePB4Show10to__string(self) {
    return String(self);
  }
  function _M0MPC15bytes5Bytes5makei(length, value) {
    if (length <= 0) {
      return $bytes_literal$1;
    }
    const arr = $makebytes(length, value(0));
    let _tmp = 1;
    while (true) {
      const i = _tmp;
      if (i < length) {
        if (i >>> 0 < arr.length) {
          arr[i] = value(i);
        } else {
          $oob();
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return arr;
  }
  function _M0MPC14char4Char7to__hex(char) {
    const code = char;
    return code >= 0 && code <= 255 ? _M0MPC14byte4Byte7to__hex(code & 255) : code <= 65535 ? `${_M0MPC14byte4Byte7to__hex(code >> 8 & 255)}${_M0MPC14byte4Byte7to__hex(code & 255)}` : `${_M0MPC14byte4Byte7to__hex(code >> 16 & 255)}${_M0MPC14byte4Byte7to__hex(code >> 8 & 255)}${_M0MPC14byte4Byte7to__hex(code & 255)}`;
  }
  function _M0MPC14char4Char11is__control(self) {
    return self >= 0 && self <= 31 ? true : self >= 127 && self <= 159;
  }
  function _M0MPC14char4Char13is__printable(self) {
    if (_M0MPC14char4Char11is__control(self)) {
      return false;
    }
    const self$2 = self;
    _L: {
      _L$2: {
        if (self$2 >= 57344 && self$2 <= 63743) {
          break _L$2;
        } else {
          if (self$2 >= 983040 && self$2 <= 1048573) {
            break _L$2;
          } else {
            if (self$2 >= 1048576 && self$2 <= 1114109) {
              break _L$2;
            }
          }
        }
        break _L;
      }
      return false;
    }
    _L$2: {
      _L$3: {
        if (self$2 === 173) {
          break _L$3;
        } else {
          if (self$2 >= 1536 && self$2 <= 1541) {
            break _L$3;
          } else {
            if (self$2 === 1564) {
              break _L$3;
            } else {
              if (self$2 === 1757) {
                break _L$3;
              } else {
                if (self$2 === 1807) {
                  break _L$3;
                } else {
                  if (self$2 >= 2192 && self$2 <= 2193) {
                    break _L$3;
                  } else {
                    if (self$2 === 2274) {
                      break _L$3;
                    } else {
                      if (self$2 === 6158) {
                        break _L$3;
                      } else {
                        if (self$2 >= 8203 && self$2 <= 8207) {
                          break _L$3;
                        } else {
                          if (self$2 >= 8234 && self$2 <= 8238) {
                            break _L$3;
                          } else {
                            if (self$2 >= 8288 && self$2 <= 8292) {
                              break _L$3;
                            } else {
                              if (self$2 >= 8294 && self$2 <= 8303) {
                                break _L$3;
                              } else {
                                if (self$2 === 65279) {
                                  break _L$3;
                                } else {
                                  if (self$2 >= 65529 && self$2 <= 65531) {
                                    break _L$3;
                                  } else {
                                    if (self$2 === 69821) {
                                      break _L$3;
                                    } else {
                                      if (self$2 === 69837) {
                                        break _L$3;
                                      } else {
                                        if (self$2 >= 78896 && self$2 <= 78911) {
                                          break _L$3;
                                        } else {
                                          if (self$2 >= 113824 && self$2 <= 113827) {
                                            break _L$3;
                                          } else {
                                            if (self$2 >= 119155 && self$2 <= 119162) {
                                              break _L$3;
                                            } else {
                                              if (self$2 === 917505) {
                                                break _L$3;
                                              } else {
                                                if (self$2 >= 917536 && self$2 <= 917631) {
                                                  break _L$3;
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
        break _L$2;
      }
      return false;
    }
    if (55296 <= self$2 && self$2 <= 57343) {
      return false;
    }
    if (self$2 === 8232 || self$2 === 8233) {
      return false;
    }
    _L$3: {
      _L$4: {
        if (self$2 >= 64976 && self$2 <= 65007) {
          break _L$4;
        } else {
          if (self$2 >= 65534 && self$2 <= 65535) {
            break _L$4;
          } else {
            if (self$2 >= 131070 && self$2 <= 131071) {
              break _L$4;
            } else {
              if (self$2 >= 196606 && self$2 <= 196607) {
                break _L$4;
              } else {
                if (self$2 >= 262142 && self$2 <= 262143) {
                  break _L$4;
                } else {
                  if (self$2 >= 327678 && self$2 <= 327679) {
                    break _L$4;
                  } else {
                    if (self$2 >= 393214 && self$2 <= 393215) {
                      break _L$4;
                    } else {
                      if (self$2 >= 458750 && self$2 <= 458751) {
                        break _L$4;
                      } else {
                        if (self$2 >= 524286 && self$2 <= 524287) {
                          break _L$4;
                        } else {
                          if (self$2 >= 589822 && self$2 <= 589823) {
                            break _L$4;
                          } else {
                            if (self$2 >= 655358 && self$2 <= 655359) {
                              break _L$4;
                            } else {
                              if (self$2 >= 720894 && self$2 <= 720895) {
                                break _L$4;
                              } else {
                                if (self$2 >= 786430 && self$2 <= 786431) {
                                  break _L$4;
                                } else {
                                  if (self$2 >= 851966 && self$2 <= 851967) {
                                    break _L$4;
                                  } else {
                                    if (self$2 >= 917502 && self$2 <= 917503) {
                                      break _L$4;
                                    } else {
                                      if (self$2 >= 983038 && self$2 <= 983039) {
                                        break _L$4;
                                      } else {
                                        if (self$2 >= 1048574 && self$2 <= 1048575) {
                                          break _L$4;
                                        } else {
                                          if (self$2 >= 1114110 && self$2 <= 1114111) {
                                            break _L$4;
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
        break _L$3;
      }
      return false;
    }
    return true;
  }
  function _M0MPC14char4Char18escape__to_2einner(self, logger, quote) {
    if (quote) {
      logger.method_table.method_3(logger.self, 39);
    }
    _L: {
      _L$2: {
        if (self === 39) {
          break _L$2;
        } else {
          if (self === 92) {
            break _L$2;
          } else {
            if (self === 10) {
              logger.method_table.method_0(logger.self, "\\n");
            } else {
              if (self === 13) {
                logger.method_table.method_0(logger.self, "\\r");
              } else {
                if (self === 8) {
                  logger.method_table.method_0(logger.self, "\\b");
                } else {
                  if (self === 9) {
                    logger.method_table.method_0(logger.self, "\\t");
                  } else {
                    if (self >= 32 && self <= 126) {
                      logger.method_table.method_3(logger.self, self);
                    } else {
                      if (!_M0MPC14char4Char13is__printable(self)) {
                        logger.method_table.method_0(logger.self, "\\u{");
                        logger.method_table.method_4(logger.self, { self: _M0MPC14char4Char7to__hex(self), method_table: _M0FP052String_24as_24_40moonbitlang_2fcore_2fbuiltin_2eShow });
                        logger.method_table.method_0(logger.self, "}");
                      } else {
                        logger.method_table.method_3(logger.self, self);
                      }
                    }
                  }
                }
              }
            }
          }
        }
        break _L;
      }
      logger.method_table.method_3(logger.self, 92);
      logger.method_table.method_3(logger.self, self);
    }
    if (quote) {
      logger.method_table.method_3(logger.self, 39);
      return;
    } else {
      return;
    }
  }
  function _M0MPC14char4Char14escape_2einner(self, quote) {
    const buf = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    _M0MPC14char4Char18escape__to_2einner(self, { self: buf, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger }, quote);
    return buf.val;
  }
  function _M0MPC15bytes9BytesView3get(self, index) {
    return index >= 0 && index < (self.end - self.start | 0) ? self.buf[self.start + index | 0] : -1;
  }
  function _M0IPC15bytes9BytesViewPB2Eq5equal(self, other) {
    const len = self.end - self.start | 0;
    return len === (other.end - other.start | 0) ? _M0MPC15bytes5Bytes20unsafe__range__equal(self.buf, self.start, other.buf, other.start, len) : false;
  }
  function _M0MPC15bytes9BytesView33bytesview__lexical__compare__impl(self, other) {
    const self_len = self.end - self.start | 0;
    const other_len = other.end - other.start | 0;
    const min_len = self_len < other_len ? self_len : other_len;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < min_len) {
        const x = self.buf[self.start + i | 0];
        const y = other.buf[other.start + i | 0];
        if (x !== y) {
          return x < y ? -1 : 1;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return $compare_int(self_len, other_len);
  }
  function _M0MPC15bytes9BytesView16lexical__compare(self, other) {
    return _M0MPC15bytes9BytesView33bytesview__lexical__compare__impl(self, other);
  }
  function _M0MPC15array10FixedArray17blit__from__bytes(self, bytes_offset, src, src_offset, length) {
    const len1 = self.length;
    const len2 = src.length;
    if (length >= 0 && (bytes_offset >= 0 && (bytes_offset <= len1 && (length <= (len1 - bytes_offset | 0) && (src_offset >= 0 && (src_offset <= len2 && length <= (len2 - src_offset | 0))))))) {
      _M0MPC15array10FixedArray12unsafe__blitGyE(self, bytes_offset, src, src_offset, length);
      return;
    } else {
      $panic();
      return;
    }
  }
  function _M0MPC15bytes9BytesView9to__owned(self) {
    if ((self.end - self.start | 0) === self.buf.length) {
      return self.buf;
    }
    const bytes = $makebytes(self.end - self.start | 0, 0);
    _M0MPC15array10FixedArray17blit__from__bytes(bytes, 0, self.buf, self.start, self.end - self.start | 0);
    return bytes;
  }
  function _M0MPC15bytes5Bytes24unsafe__read__uint32__le(bytes, index) {
    const _p$3 = bytes[index];
    const _p$4 = bytes[index + 1 | 0];
    const _tmp = _p$3 | _p$4 << 8;
    const _p$5 = bytes[index + 2 | 0];
    const _tmp$2 = _tmp | _p$5 << 16;
    const _p$6 = bytes[index + 3 | 0];
    return _tmp$2 | _p$6 << 24;
  }
  function _M0FPB22find__byte__from__view(target, start, end, byte) {
    let _tmp = start;
    while (true) {
      const pos = _tmp;
      if (pos < end) {
        if (target.buf[target.start + pos | 0] === byte) {
          return pos;
        }
        _tmp = pos + 1 | 0;
        continue;
      } else {
        return -1;
      }
    }
  }
  function _M0FPB23find__rabin__karp__fromN4hashS2347(bytes, start, length) {
    let _tmp = 0;
    let _tmp$2 = 0;
    while (true) {
      const i = _tmp;
      const hash = _tmp$2;
      if (i < length) {
        _tmp = i + 1 | 0;
        const _tmp$3 = Math.imul(hash, 16777619) | 0;
        const _p$3 = bytes.buf[bytes.start + (start + i | 0) | 0];
        _tmp$2 = (_tmp$3 >>> 0) + (_p$3 >>> 0) | 0;
        continue;
      } else {
        return hash;
      }
    }
  }
  function _M0FPB23find__rabin__karp__from(target, pattern, start) {
    const pattern_len = pattern.end - pattern.start | 0;
    const target_len = target.end - target.start | 0;
    if ((start + pattern_len | 0) > target_len) {
      return undefined;
    }
    const target_start = target.start;
    const pattern_start = pattern.start;
    const pattern_hash = _M0FPB23find__rabin__karp__fromN4hashS2347(pattern, 0, pattern_len);
    let pow;
    let _tmp = 1;
    let _tmp$2 = 16777619;
    let _tmp$3 = pattern_len;
    while (true) {
      const pow$2 = _tmp;
      const square = _tmp$2;
      const exp = _tmp$3;
      if (exp > 0) {
        const next_pow = (exp % 2 | 0) === 1 ? Math.imul(pow$2, square) | 0 : pow$2;
        _tmp = next_pow;
        _tmp$2 = Math.imul(square, square) | 0;
        _tmp$3 = exp / 2 | 0;
        continue;
      } else {
        pow = pow$2;
        break;
      }
    }
    const hash = _M0FPB23find__rabin__karp__fromN4hashS2347(target, start, pattern_len);
    if (hash === pattern_hash && _M0MPC15bytes5Bytes20unsafe__range__equal(target.buf, target_start + start | 0, pattern.buf, pattern_start, pattern_len)) {
      return start;
    }
    let _tmp$4 = start + pattern_len | 0;
    let _tmp$5 = hash;
    while (true) {
      const index = _tmp$4;
      const hash$2 = _tmp$5;
      if (index < target_len) {
        const _tmp$6 = Math.imul(hash$2, 16777619) | 0;
        const _p$3 = target.buf[target.start + index | 0];
        const hash$3 = (_tmp$6 >>> 0) + (_p$3 >>> 0) | 0;
        const _p$4 = target.buf[target.start + (index - pattern_len | 0) | 0];
        const hash$4 = (hash$3 >>> 0) - ((Math.imul(pow, _p$4) | 0) >>> 0) | 0;
        const candidate = (index - pattern_len | 0) + 1 | 0;
        if (hash$4 === pattern_hash && _M0MPC15bytes5Bytes20unsafe__range__equal(target.buf, target_start + candidate | 0, pattern.buf, pattern_start, pattern_len)) {
          return candidate;
        }
        _tmp$4 = index + 1 | 0;
        _tmp$5 = hash$4;
        continue;
      } else {
        return undefined;
      }
    }
  }
  function _M0FPB29find__long__by__byte__scanner(target, pattern) {
    const target_len = target.end - target.start | 0;
    const pattern_len = pattern.end - pattern.start | 0;
    const last = target_len - pattern_len | 0;
    const target_start = target.start;
    const pattern_start = pattern.start;
    const first_byte = pattern.buf[pattern.start];
    let _tmp = 0;
    let _tmp$2 = 0;
    while (true) {
      const pos = _tmp;
      const failures = _tmp$2;
      if (pos <= last) {
        const found = _M0FPB22find__byte__from__view(target, pos, target_len, first_byte);
        if (found < 0 || found > last) {
          return undefined;
        }
        if (_M0MPC15bytes5Bytes20unsafe__range__equal(target.buf, (target_start + found | 0) + 1 | 0, pattern.buf, pattern_start + 1 | 0, pattern_len - 1 | 0)) {
          return found;
        }
        const failures$2 = failures + 1 | 0;
        if (failures$2 > 64 || failures$2 > (4 + (found / 16 | 0) | 0)) {
          return _M0FPB23find__rabin__karp__from(target, pattern, found + 1 | 0);
        }
        _tmp = found + 1 | 0;
        _tmp$2 = failures$2;
        continue;
      } else {
        return undefined;
      }
    }
  }
  function _M0FPB11find__short(target, pattern) {
    const target_len = target.end - target.start | 0;
    const pattern_len = pattern.end - pattern.start | 0;
    const target_start = target.start;
    const pattern_start = pattern.start;
    const last_offset = pattern_len - 1 | 0;
    const last_byte = pattern.buf[pattern.start + last_offset | 0];
    let _tmp = last_offset;
    while (true) {
      const anchor_pos = _tmp;
      if (anchor_pos < target_len) {
        const found = _M0FPB22find__byte__from__view(target, anchor_pos, target_len, last_byte);
        if (found < 0) {
          return undefined;
        }
        const candidate = found - last_offset | 0;
        if (_M0MPC15bytes5Bytes20unsafe__range__equal(target.buf, target_start + candidate | 0, pattern.buf, pattern_start, last_offset)) {
          return candidate;
        }
        _tmp = found + 1 | 0;
        continue;
      } else {
        return undefined;
      }
    }
  }
  function _M0FPB11find__index(target, pattern) {
    const target_len = target.end - target.start | 0;
    const pattern_len = pattern.end - pattern.start | 0;
    if (pattern_len === 0) {
      return _M0FPB11find__indexN6constrS2400;
    }
    if (pattern_len > target_len) {
      return undefined;
    }
    if (pattern_len === 1) {
      const found = _M0FPB22find__byte__from__view(target, 0, target_len, pattern.buf[pattern.start]);
      return found < 0 ? undefined : found;
    } else {
      return pattern_len === target_len ? (_M0IPC15bytes9BytesViewPB2Eq5equal(target, pattern) ? _M0FPB11find__indexN6constrS2401 : undefined) : pattern_len <= 32 ? _M0FPB11find__short(target, pattern) : _M0FPB29find__long__by__byte__scanner(target, pattern);
    }
  }
  function _M0MPC15bytes9BytesView4find(target, pattern) {
    return _M0FPB11find__index(target, pattern);
  }
  function _M0MPC15bytes5Bytes4find(target, pattern) {
    return _M0MPC15bytes9BytesView4find(new _M0TPC15bytes9BytesView(target, 0, target.length), pattern);
  }
  function _M0MPC15bytes5Bytes16lexical__compare(self, other) {
    return _M0MPC15bytes9BytesView16lexical__compare(new _M0TPC15bytes9BytesView(self, 0, self.length), new _M0TPC15bytes9BytesView(other, 0, other.length));
  }
  function _M0MPC15bytes5Bytes11from__array(arr) {
    const len = arr.end - arr.start | 0;
    if (len === 0) {
      return $bytes_literal$1;
    }
    const result = _M0MPB18UninitializedArray23unsafe__make__and__blitGyE(arr.buf, len, arr.start, 0, len);
    return result;
  }
  function _M0MPC15array5Array44unsafe__make__and__blit__from__fixed_2einnerGyE(src, allocate_len, len, src_offset, dst_offset) {
    return new _M0TPB5ArrayGyE(_M0MPB18UninitializedArray36unsafe__make__and__blit__from__fixedGyE(src, allocate_len, src_offset, dst_offset, len), allocate_len);
  }
  function _M0MPC15bytes5Bytes9to__array(self) {
    const len = self.length;
    return _M0MPC15array5Array44unsafe__make__and__blit__from__fixed_2einnerGyE(self, len, len, 0, 0);
  }
  function _M0IPC15bytes5BytesPB4Hash13hash__combine(self, hasher) {
    _M0MPB6Hasher7combineGRPC15bytes9BytesViewE(hasher, new _M0TPC15bytes9BytesView(self, 0, self.length));
  }
  function _M0MPC15array12MutArrayView4swapGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, i, j) {
    const temp = arr.buf[arr.start + i | 0];
    arr.buf[arr.start + i | 0] = arr.buf[arr.start + j | 0];
    arr.buf[arr.start + j | 0] = temp;
  }
  function _M0MPC15array12MutArrayView5sliceGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, start, end) {
    const _bind$2 = arr.end - arr.start | 0;
    if (start < 0 || (start > end || end > _bind$2)) {
      $panic();
    }
    return new _M0TPB12MutArrayViewGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr.buf, start + arr.start | 0, end + arr.start | 0);
  }
  function _M0MPC15array12MutArrayView14rev__in__placeGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr) {
    const len = arr.end - arr.start | 0;
    const mid_len = len / 2 | 0;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < mid_len) {
        const j = (len - i | 0) - 1 | 0;
        const temp = arr.buf[arr.start + i | 0];
        arr.buf[arr.start + i | 0] = arr.buf[arr.start + j | 0];
        arr.buf[arr.start + j | 0] = temp;
        _tmp = i + 1 | 0;
        continue;
      } else {
        return;
      }
    }
  }
  function _M0FPB17fixed__get__limit(len) {
    let _tmp = len;
    let _tmp$2 = 0;
    while (true) {
      const len$2 = _tmp;
      const limit = _tmp$2;
      if (len$2 > 0) {
        _tmp = len$2 / 2 | 0;
        _tmp$2 = limit + 1 | 0;
        continue;
      } else {
        return limit;
      }
    }
  }
  function _M0FPB23fixed__bubble__sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp) {
    const _bind$2 = arr.end - arr.start | 0;
    let _tmp = 1;
    while (true) {
      const i = _tmp;
      if (i < _bind$2) {
        let _tmp$2 = i;
        while (true) {
          const j = _tmp$2;
          if (j > 0 && cmp(arr.buf[arr.start + (j - 1 | 0) | 0], arr.buf[arr.start + j | 0]) > 0) {
            _M0MPC15array12MutArrayView4swapGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, j, j - 1 | 0);
            _tmp$2 = j - 1 | 0;
            continue;
          } else {
            break;
          }
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        return;
      }
    }
  }
  function _M0FPB24fixed__choose__pivot__byN7sort__2S2462GRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp, swaps, a, b) {
    if (cmp(arr.buf[arr.start + a | 0], arr.buf[arr.start + b | 0]) > 0) {
      _M0MPC15array12MutArrayView4swapGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, a, b);
      swaps.val = swaps.val + 1 | 0;
      return;
    } else {
      return;
    }
  }
  function _M0FPB24fixed__choose__pivot__byN7sort__3S2463GRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp, swaps, a, b, c) {
    _M0FPB24fixed__choose__pivot__byN7sort__2S2462GRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp, swaps, a, b);
    _M0FPB24fixed__choose__pivot__byN7sort__2S2462GRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp, swaps, b, c);
    _M0FPB24fixed__choose__pivot__byN7sort__2S2462GRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp, swaps, a, b);
  }
  function _M0FPB24fixed__choose__pivot__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp) {
    const len = arr.end - arr.start | 0;
    const swaps = new _M0TPB8MutLocalGiE(0);
    const b = Math.imul(len / 4 | 0, 2) | 0;
    if (len >= 8) {
      const a = Math.imul(len / 4 | 0, 1) | 0;
      const c = Math.imul(len / 4 | 0, 3) | 0;
      if (len > 50) {
        _M0FPB24fixed__choose__pivot__byN7sort__3S2463GRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp, swaps, a - 1 | 0, a, a + 1 | 0);
        _M0FPB24fixed__choose__pivot__byN7sort__3S2463GRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp, swaps, b - 1 | 0, b, b + 1 | 0);
        _M0FPB24fixed__choose__pivot__byN7sort__3S2463GRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp, swaps, c - 1 | 0, c, c + 1 | 0);
      }
      _M0FPB24fixed__choose__pivot__byN7sort__3S2463GRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp, swaps, a, b, c);
    }
    if (swaps.val === 12) {
      _M0MPC15array12MutArrayView14rev__in__placeGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr);
      return { _0: (len - b | 0) - 1 | 0, _1: true };
    } else {
      return { _0: b, _1: swaps.val === 0 };
    }
  }
  function _M0FPB21fixed__sift__down__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, index, cmp) {
    const len = arr.end - arr.start | 0;
    const half = len / 2 | 0;
    let _tmp = index;
    while (true) {
      const index$2 = _tmp;
      if (index$2 < half) {
        const left = (Math.imul(index$2, 2) | 0) + 1 | 0;
        const right = left + 1 | 0;
        const child = right < len && cmp(arr.buf[arr.start + left | 0], arr.buf[arr.start + right | 0]) < 0 ? right : left;
        if (cmp(arr.buf[arr.start + index$2 | 0], arr.buf[arr.start + child | 0]) >= 0) {
          return undefined;
        }
        _M0MPC15array12MutArrayView4swapGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, index$2, child);
        _tmp = child;
        continue;
      } else {
        return;
      }
    }
  }
  function _M0FPB21fixed__heap__sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp) {
    const len = arr.end - arr.start | 0;
    const _bind$2 = len / 2 | 0;
    let _tmp = _bind$2 - 1 | 0;
    let _tmp$2 = _bind$2 > 0;
    while (true) {
      const i = _tmp;
      const _more = _tmp$2;
      if (_more) {
        _M0FPB21fixed__sift__down__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, i, cmp);
        _tmp = i - 1 | 0;
        _tmp$2 = i > 0;
        continue;
      } else {
        break;
      }
    }
    let _tmp$3 = len - 1 | 0;
    let _tmp$4 = len > 1;
    while (true) {
      const i = _tmp$3;
      const _more = _tmp$4;
      if (_more) {
        _M0MPC15array12MutArrayView4swapGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, 0, i);
        _M0FPB21fixed__sift__down__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(_M0MPC15array12MutArrayView5sliceGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, 0, i), 0, cmp);
        _tmp$3 = i - 1 | 0;
        _tmp$4 = i > 1;
        continue;
      } else {
        return;
      }
    }
  }
  function _M0FPB20fixed__partition__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp, pivot_index) {
    _M0MPC15array12MutArrayView4swapGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, pivot_index, (arr.end - arr.start | 0) - 1 | 0);
    const pivot = arr.buf[arr.start + ((arr.end - arr.start | 0) - 1 | 0) | 0];
    const _bind$2 = (arr.end - arr.start | 0) - 1 | 0;
    let _tmp = 0;
    let _tmp$2 = 0;
    let _tmp$3 = true;
    while (true) {
      const j = _tmp;
      const i = _tmp$2;
      const partitioned = _tmp$3;
      if (j < _bind$2) {
        if (cmp(arr.buf[arr.start + j | 0], pivot) < 0) {
          if (i !== j) {
            _M0MPC15array12MutArrayView4swapGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, i, j);
            _tmp = j + 1 | 0;
            _tmp$2 = i + 1 | 0;
            _tmp$3 = false;
            continue;
          } else {
            _tmp = j + 1 | 0;
            _tmp$2 = i + 1 | 0;
            continue;
          }
        } else {
          _tmp = j + 1 | 0;
          continue;
        }
      } else {
        _M0MPC15array12MutArrayView4swapGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, i, (arr.end - arr.start | 0) - 1 | 0);
        return { _0: i, _1: partitioned };
      }
    }
  }
  function _M0FPB28fixed__try__bubble__sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp) {
    const _bind$2 = arr.end - arr.start | 0;
    let _tmp = 1;
    let _tmp$2 = 0;
    while (true) {
      const i = _tmp;
      const tries = _tmp$2;
      if (i < _bind$2) {
        let sorted;
        let _tmp$3 = i;
        let _tmp$4 = true;
        while (true) {
          const j = _tmp$3;
          const sorted$2 = _tmp$4;
          if (j > 0 && cmp(arr.buf[arr.start + (j - 1 | 0) | 0], arr.buf[arr.start + j | 0]) > 0) {
            _M0MPC15array12MutArrayView4swapGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, j, j - 1 | 0);
            _tmp$3 = j - 1 | 0;
            _tmp$4 = false;
            continue;
          } else {
            sorted = sorted$2;
            break;
          }
        }
        if (!sorted) {
          const tries$2 = tries + 1 | 0;
          if (tries$2 > 8) {
            return false;
          }
          _tmp = i + 1 | 0;
          _tmp$2 = tries$2;
          continue;
        } else {
          _tmp = i + 1 | 0;
          continue;
        }
      } else {
        return true;
      }
    }
  }
  function _M0FPB22fixed__quick__sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr, cmp, pred, limit) {
    let _tmp = limit;
    let _tmp$2 = arr;
    let _tmp$3 = pred;
    let _tmp$4 = true;
    let _tmp$5 = true;
    while (true) {
      const limit$2 = _tmp;
      const arr$2 = _tmp$2;
      const pred$2 = _tmp$3;
      const was_partitioned = _tmp$4;
      const balanced = _tmp$5;
      const len = arr$2.end - arr$2.start | 0;
      if (len <= 16) {
        if (len >= 2) {
          _M0FPB23fixed__bubble__sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr$2, cmp);
        }
        return undefined;
      }
      if (limit$2 === 0) {
        _M0FPB21fixed__heap__sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr$2, cmp);
        return undefined;
      }
      const _bind$2 = _M0FPB24fixed__choose__pivot__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr$2, cmp);
      const _pivot_index = _bind$2._0;
      const _likely_sorted = _bind$2._1;
      if (was_partitioned && (balanced && _likely_sorted)) {
        if (_M0FPB28fixed__try__bubble__sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr$2, cmp)) {
          return undefined;
        }
      }
      const _bind$3 = _M0FPB20fixed__partition__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr$2, cmp, _pivot_index);
      const _pivot = _bind$3._0;
      const _partitioned = _bind$3._1;
      const _p$3 = len - _pivot | 0;
      const balanced$2 = (_pivot > _p$3 ? _p$3 : _pivot) >= (len / 8 | 0);
      const limit$3 = !balanced$2 ? limit$2 - 1 | 0 : limit$2;
      if (pred$2 === undefined) {
      } else {
        const _Some = pred$2;
        const _p$4 = _Some;
        if (cmp(_p$4, arr$2.buf[arr$2.start + _pivot | 0]) === 0) {
          let i;
          let _tmp$6 = _pivot;
          while (true) {
            const i$2 = _tmp$6;
            if (i$2 < len && cmp(_p$4, arr$2.buf[arr$2.start + i$2 | 0]) === 0) {
              _tmp$6 = i$2 + 1 | 0;
              continue;
            } else {
              i = i$2;
              break;
            }
          }
          _tmp = limit$3;
          _tmp$2 = _M0MPC15array12MutArrayView5sliceGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr$2, i, len);
          _tmp$4 = _partitioned;
          _tmp$5 = balanced$2;
          continue;
        }
      }
      const left = _M0MPC15array12MutArrayView5sliceGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr$2, 0, _pivot);
      const right = _M0MPC15array12MutArrayView5sliceGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(arr$2, _pivot + 1 | 0, len);
      if ((left.end - left.start | 0) < (right.end - right.start | 0)) {
        _M0FPB22fixed__quick__sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(left, cmp, pred$2, limit$3);
        _tmp = limit$3;
        _tmp$2 = right;
        _tmp$3 = arr$2.buf[arr$2.start + _pivot | 0];
        _tmp$4 = _partitioned;
        _tmp$5 = balanced$2;
        continue;
      } else {
        _M0FPB22fixed__quick__sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(right, cmp, arr$2.buf[arr$2.start + _pivot | 0], limit$3);
        _tmp = limit$3;
        _tmp$2 = left;
        _tmp$4 = _partitioned;
        _tmp$5 = balanced$2;
        continue;
      }
    }
  }
  function _M0MPC15array12MutArrayView8sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(self, cmp) {
    _M0FPB22fixed__quick__sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(self, cmp, undefined, _M0FPB17fixed__get__limit(self.end - self.start | 0));
  }
  function _M0MPC15array5Array8sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(self, cmp) {
    const _bind$2 = self.len;
    _M0MPC15array12MutArrayView8sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(new _M0TPB12MutArrayViewGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(self.buf, 0, _bind$2), cmp);
  }
  function _M0MPC15array5Array12unsafe__blitGRP214newtype_2dstar17sqlite__changeset4CellE(dst, dst_offset, src, src_offset, len) {
    _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGRPC16string10StringViewEE(dst.buf, dst_offset, src.buf, src_offset, len);
  }
  function _M0MPC15array5Array4makeGRP214newtype_2dstar17sqlite__changeset4CellE(len, elem) {
    const arr = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(len);
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < len) {
        arr.buf[i] = elem;
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return arr;
  }
  function _M0MPC15array5Array4makeGbE(len, elem) {
    const arr = _M0MPC15array5Array20unsafe__make__uninitGbE(len);
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < len) {
        arr.buf[i] = elem;
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return arr;
  }
  function _M0MPC15array5Array17reserve__capacityGsE(self, capacity) {
    if (_M0MPC15array5Array8capacityGRPC16string10StringViewE(self) >= capacity) {
      return undefined;
    }
    _M0MPC15array5Array14resize__bufferGRPC16string10StringViewE(self, capacity);
  }
  function _M0MPC15array5Array6appendGsE(self, other) {
    const src = other.buf;
    const src_offset = other.start;
    const append_len = other.end - other.start | 0;
    const old_len = self.len;
    const new_len = old_len + append_len | 0;
    if (new_len >= old_len) {
      if (new_len > self.buf.length) {
        _M0MPC15array5Array7reallocGRPC16string10StringViewE(self, new_len);
      }
      self.len = new_len;
      _M0MPB18UninitializedArray12unsafe__blitGRPC16string10StringViewE(self.buf, old_len, src, src_offset, append_len);
      return;
    } else {
      $panic();
      return;
    }
  }
  function _M0MPC15array5Array3popGRPC14json10WriteFrameE(self) {
    const len = self.len;
    if (len === 0) {
      return undefined;
    } else {
      const index = len - 1 | 0;
      const v = self.buf[index];
      self.len = index;
      return v;
    }
  }
  function _M0MPC15array5Array4copyGRP214newtype_2dstar17sqlite__changeset4CellE(self) {
    const len = self.len;
    if (len === 0) {
      return new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset4CellE([], 0);
    }
    const arr = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(len);
    _M0MPC15array5Array12unsafe__blitGRP214newtype_2dstar17sqlite__changeset4CellE(arr, 0, self, 0, len);
    return arr;
  }
  function _M0MPC15array5Array3getGRP214newtype_2dstar17sqlite__changeset5TableE(self, index) {
    const len = self.len;
    return index >= 0 && index < len ? self.buf[index] : undefined;
  }
  function _M0IPC15array5ArrayPB2Eq5equalGRP214newtype_2dstar17sqlite__changeset4CellE(self, other) {
    const self_len = self.len;
    const other_len = other.len;
    if (self_len === other_len) {
      let _tmp = 0;
      while (true) {
        const i = _tmp;
        if (i < self_len) {
          if (_M0IP214newtype_2dstar17sqlite__changeset4CellPB2Eq5equal(self.buf[i], other.buf[i])) {
          } else {
            return false;
          }
          _tmp = i + 1 | 0;
          continue;
        } else {
          return true;
        }
      }
    } else {
      return false;
    }
  }
  function _M0IPC15array5ArrayPB3Add3addGsE(self, other) {
    const len_self = self.len;
    const len_other = other.len;
    if (len_self === 0) {
      return _M0MPC15array5Array31unsafe__make__and__blit_2einnerGsE(other.buf, len_other, len_other, 0, 0);
    } else {
      const result = _M0MPC15array5Array31unsafe__make__and__blit_2einnerGsE(self.buf, len_self + len_other | 0, len_self, 0, 0);
      _M0MPB18UninitializedArray12unsafe__blitGRPC16string10StringViewE(result.buf, len_self, other.buf, 0, len_other);
      return result;
    }
  }
  function _M0MPC15array5Array10push__iterGsE(self, iter) {
    const _bind$2 = iter.size_hint;
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const _n = _Some;
      _M0MPC15array5Array17reserve__capacityGsE(self, self.len + _n | 0);
    }
    while (true) {
      const _bind$3 = _M0MPB4Iter4nextGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(iter);
      if (_bind$3 === undefined) {
        return;
      } else {
        const _Some = _bind$3;
        const _x = _Some;
        _M0MPC15array5Array4pushGRPC16string10StringViewE(self, _x);
        continue;
      }
    }
  }
  function _M0MPC15array5Array4joinGRPC16string10StringViewE(self, separator) {
    return _M0MPC15array9ArrayView4joinGRPC16string10StringViewE(new _M0TPB9ArrayViewGRPC16string10StringViewE(self.buf, 0, self.len), separator);
  }
  function _M0MPC15array5Array4joinGsE(self, separator) {
    return _M0MPC15array9ArrayView4joinGsE(new _M0TPB9ArrayViewGsE(self.buf, 0, self.len), separator);
  }
  function _M0FPC15float35f2s__multiple__of__power__of__5__32(value, p) {
    let value$2 = value;
    let count = 0;
    while (true) {
      if (((value$2 >>> 0) % (5 >>> 0) | 0) === 0) {
        value$2 = (value$2 >>> 0) / (5 >>> 0) | 0;
        count = count + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return count >= p;
  }
  function _M0FPC15float19f2s__mul__shift__32(m, factor, shift) {
    const factor_lo = BigInt.asUintN(64, factor & 4294967295n);
    const factor_hi = BigInt.asUintN(64, BigInt.asUintN(64, factor) >> BigInt(32 & 63));
    const m$2 = BigInt.asUintN(64, BigInt(m >>> 0));
    const bits0 = BigInt.asUintN(64, m$2 * factor_lo);
    const bits1 = BigInt.asUintN(64, m$2 * factor_hi);
    const sum = BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asUintN(64, bits0) >> BigInt(32 & 63)) + bits1);
    return Number(BigInt.asUintN(32, BigInt.asUintN(64, BigInt.asUintN(64, sum) >> BigInt(shift - 32 & 63)))) | 0;
  }
  function _M0FPC15float30f2s__mul__pow5__inv__div__pow2(m, q, j) {
    return _M0FPC15float19f2s__mul__shift__32(m, BigInt.asUintN(64, (q >>> 0 < _M0FPC15float25f2s__pow5__inv__split__hi.length ? _M0FPC15float25f2s__pow5__inv__split__hi[q] : $oob()) + 1n), j);
  }
  function _M0FPC15float25f2s__mul__pow5__div__pow2(m, i, j) {
    return _M0FPC15float19f2s__mul__shift__32(m, i >>> 0 < _M0FPC15float20f2s__pow5__split__hi.length ? _M0FPC15float20f2s__pow5__split__hi[i] : $oob(), j);
  }
  function _M0FPC15float3f2d(ieee_mantissa, ieee_exponent) {
    const e2 = ieee_exponent === 0 ? -151 : ((ieee_exponent - 127 | 0) - 23 | 0) - 2 | 0;
    const m2 = ieee_exponent === 0 ? ieee_mantissa : 8388608 | ieee_mantissa;
    const even = (m2 & 1) === 0;
    const mv = Math.imul(4, m2) | 0;
    const mp = ((Math.imul(4, m2) | 0) >>> 0) + (2 >>> 0) | 0;
    const mm_shift = ieee_mantissa !== 0 || ieee_exponent >>> 0 <= 1 >>> 0 ? 1 : 0;
    const mm = ((((Math.imul(4, m2) | 0) >>> 0) - (1 >>> 0) | 0) >>> 0) - (mm_shift >>> 0) | 0;
    let vr = 0;
    let vp = 0;
    let vm = 0;
    let e10 = 0;
    let vm_is_trailing_zeros = false;
    let vr_is_trailing_zeros = false;
    let last_removed_digit = 0;
    if (e2 >= 0) {
      const q = Math.imul(e2, 78913) >> 18;
      e10 = q;
      const k = (61 + ((Math.imul(q, 1217359) >> 19) + 1 | 0) | 0) - 1 | 0;
      const i = ((-e2 | 0) + q | 0) + k | 0;
      vr = _M0FPC15float30f2s__mul__pow5__inv__div__pow2(mv, q, i);
      vp = _M0FPC15float30f2s__mul__pow5__inv__div__pow2(mp, q, i);
      vm = _M0FPC15float30f2s__mul__pow5__inv__div__pow2(mm, q, i);
      if (q !== 0 && ((((vp >>> 0) - (1 >>> 0) | 0) >>> 0) / (10 >>> 0) | 0) >>> 0 <= ((vm >>> 0) / (10 >>> 0) | 0) >>> 0) {
        const _p$3 = q - 1 | 0;
        const l = (61 + ((Math.imul(_p$3, 1217359) >> 19) + 1 | 0) | 0) - 1 | 0;
        last_removed_digit = (_M0FPC15float30f2s__mul__pow5__inv__div__pow2(mv, q - 1 | 0, (((-e2 | 0) + q | 0) - 1 | 0) + l | 0) >>> 0) % (10 >>> 0) | 0;
      }
      if (q <= 9) {
        if (((mv >>> 0) % (5 >>> 0) | 0) === 0) {
          vr_is_trailing_zeros = _M0FPC15float35f2s__multiple__of__power__of__5__32(mv, q);
        } else {
          if (even) {
            vm_is_trailing_zeros = _M0FPC15float35f2s__multiple__of__power__of__5__32(mm, q);
          } else {
            if (_M0FPC15float35f2s__multiple__of__power__of__5__32(mp, q)) {
              vp = (vp >>> 0) - (1 >>> 0) | 0;
            }
          }
        }
      }
    } else {
      const _p$3 = -e2 | 0;
      const q = Math.imul(_p$3, 732923) >> 20;
      e10 = q + e2 | 0;
      const i = (-e2 | 0) - q | 0;
      const k = ((Math.imul(i, 1217359) >> 19) + 1 | 0) - 61 | 0;
      let j = q - k | 0;
      vr = _M0FPC15float25f2s__mul__pow5__div__pow2(mv, i, j);
      vp = _M0FPC15float25f2s__mul__pow5__div__pow2(mp, i, j);
      vm = _M0FPC15float25f2s__mul__pow5__div__pow2(mm, i, j);
      if (q !== 0 && ((((vp >>> 0) - (1 >>> 0) | 0) >>> 0) / (10 >>> 0) | 0) >>> 0 <= ((vm >>> 0) / (10 >>> 0) | 0) >>> 0) {
        const _tmp = q - 1 | 0;
        const _p$4 = i + 1 | 0;
        j = _tmp - (((Math.imul(_p$4, 1217359) >> 19) + 1 | 0) - 61 | 0) | 0;
        last_removed_digit = (_M0FPC15float25f2s__mul__pow5__div__pow2(mv, i + 1 | 0, j) >>> 0) % (10 >>> 0) | 0;
      }
      if (q <= 1) {
        vr_is_trailing_zeros = true;
        if (even) {
          vm_is_trailing_zeros = mm_shift === 1;
        } else {
          vp = (vp >>> 0) - (1 >>> 0) | 0;
        }
      } else {
        if (q < 31) {
          const _p$4 = q - 1 | 0;
          vr_is_trailing_zeros = (mv & ((1 << _p$4 >>> 0) - (1 >>> 0) | 0)) === 0;
        }
      }
    }
    let removed = 0;
    let output;
    if (vm_is_trailing_zeros || vr_is_trailing_zeros) {
      while (true) {
        if (((vp >>> 0) / (10 >>> 0) | 0) >>> 0 > ((vm >>> 0) / (10 >>> 0) | 0) >>> 0) {
          vm_is_trailing_zeros = vm_is_trailing_zeros && ((vm >>> 0) - ((Math.imul((vm >>> 0) / (10 >>> 0) | 0, 10) | 0) >>> 0) | 0) === 0;
          vr_is_trailing_zeros = vr_is_trailing_zeros && last_removed_digit === 0;
          last_removed_digit = (vr >>> 0) % (10 >>> 0) | 0;
          vr = (vr >>> 0) / (10 >>> 0) | 0;
          vp = (vp >>> 0) / (10 >>> 0) | 0;
          vm = (vm >>> 0) / (10 >>> 0) | 0;
          removed = removed + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      if (vm_is_trailing_zeros) {
        while (true) {
          if (((vm >>> 0) % (10 >>> 0) | 0) === 0) {
            vr_is_trailing_zeros = vr_is_trailing_zeros && last_removed_digit === 0;
            last_removed_digit = (vr >>> 0) % (10 >>> 0) | 0;
            vr = (vr >>> 0) / (10 >>> 0) | 0;
            vm = (vm >>> 0) / (10 >>> 0) | 0;
            removed = removed + 1 | 0;
            continue;
          } else {
            break;
          }
        }
      }
      if (vr_is_trailing_zeros && (last_removed_digit === 5 && ((vr >>> 0) % (2 >>> 0) | 0) === 0)) {
        last_removed_digit = 4;
      }
      output = vr === vm && (!even || !vm_is_trailing_zeros) || last_removed_digit >>> 0 >= 5 >>> 0 ? (vr >>> 0) + (1 >>> 0) | 0 : vr;
    } else {
      while (true) {
        if (((vp >>> 0) / (10 >>> 0) | 0) >>> 0 > ((vm >>> 0) / (10 >>> 0) | 0) >>> 0) {
          last_removed_digit = (vr >>> 0) % (10 >>> 0) | 0;
          vr = (vr >>> 0) / (10 >>> 0) | 0;
          vp = (vp >>> 0) / (10 >>> 0) | 0;
          vm = (vm >>> 0) / (10 >>> 0) | 0;
          removed = removed + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      output = vr === vm || last_removed_digit >>> 0 >= 5 >>> 0 ? (vr >>> 0) + (1 >>> 0) | 0 : vr;
    }
    return new _M0TPC15float17FloatingDecimal32(output, e10 + removed | 0);
  }
  function _M0IPC15float5FloatPB4Show10to__string(self) {
    const bits = $i32_reinterpret_f32(self);
    const ieee_mantissa = bits & 8388607;
    const ieee_exponent = bits >>> 23 & 255;
    if (ieee_exponent === 255 || ieee_exponent === 0 && ieee_mantissa === 0) {
      return String(self);
    }
    const decimal = _M0FPC15float3f2d(ieee_mantissa, ieee_exponent);
    let mantissa = decimal.mantissa;
    let exponent = decimal.exponent;
    while (true) {
      if (((mantissa >>> 0) % (10 >>> 0) | 0) === 0) {
        mantissa = (mantissa >>> 0) / (10 >>> 0) | 0;
        exponent = exponent + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const digits = _M0MPC14uint4UInt18to__string_2einner(mantissa, 10);
    const length = digits.length;
    const exp = (exponent + length | 0) - 1 | 0;
    const builder = _M0MPB13StringBuilder21StringBuilder_2einner(16);
    if ((bits >>> 31 | 0) !== 0) {
      _M0IPB13StringBuilderPB6Logger11write__char(builder, 45);
    }
    if (!(exp >= -6 && exp < 21)) {
      const _bind$2 = digits.length;
      const _bind$3 = _M0MPC16string6String26unsafe__clamp__end__offset(digits, 0, 0, _bind$2, 1);
      _M0IPB13StringBuilderPB6Logger11write__view(builder, new _M0TPC16string10StringView(digits, 0, _bind$3));
      if (length > 1) {
        const _p$3 = ".";
        builder.val = `${builder.val}${_p$3}`;
        const _bind$4 = digits.length;
        const _bind$5 = _M0MPC16string6String28unsafe__clamp__start__offset(digits, 0, _bind$4, 1);
        _M0MPB13StringBuilder13write__objectGRPC16string10StringViewE(builder, new _M0TPC16string10StringView(digits, _bind$5, _bind$4));
      }
      const _p$3 = "e";
      builder.val = `${builder.val}${_p$3}`;
      _M0MPB13StringBuilder13write__objectGcE(builder, exp < 0 ? 45 : 43);
      _M0MPB13StringBuilder13write__objectGiE(builder, exp < 0 ? -exp | 0 : exp);
    } else {
      if (exp < 0) {
        const _p$3 = "0.";
        builder.val = `${builder.val}${_p$3}`;
        const _bind$2 = (-exp | 0) - 1 | 0;
        let _tmp = 0;
        while (true) {
          const _ = _tmp;
          if (_ < _bind$2) {
            _M0IPB13StringBuilderPB6Logger11write__char(builder, 48);
            _tmp = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        builder.val = `${builder.val}${digits}`;
      } else {
        if ((exp + 1 | 0) >= length) {
          builder.val = `${builder.val}${digits}`;
          const _bind$2 = (exp + 1 | 0) - length | 0;
          let _tmp = 0;
          while (true) {
            const _ = _tmp;
            if (_ < _bind$2) {
              _M0IPB13StringBuilderPB6Logger11write__char(builder, 48);
              _tmp = _ + 1 | 0;
              continue;
            } else {
              break;
            }
          }
        } else {
          const _bind$2 = exp + 1 | 0;
          const _bind$3 = digits.length;
          const _bind$4 = _M0MPC16string6String26unsafe__clamp__end__offset(digits, 0, 0, _bind$3, _bind$2);
          _M0MPB13StringBuilder13write__objectGRPC16string10StringViewE(builder, new _M0TPC16string10StringView(digits, 0, _bind$4));
          const _p$3 = ".";
          builder.val = `${builder.val}${_p$3}`;
          const _bind$5 = exp + 1 | 0;
          const _bind$6 = digits.length;
          const _bind$7 = _M0MPC16string6String28unsafe__clamp__start__offset(digits, 0, _bind$6, _bind$5);
          _M0MPB13StringBuilder13write__objectGRPC16string10StringViewE(builder, new _M0TPC16string10StringView(digits, _bind$7, _bind$6));
        }
      }
    }
    return builder.val;
  }
  function _M0FPC16buffer24buffer__growth__capacity(current, len, required) {
    if (required < len) {
      $panic("Buffer capacity overflow");
    }
    let _tmp = current > 8 ? current : 8;
    while (true) {
      const space = _tmp;
      if (space >= required) {
        return space;
      }
      const next = Math.imul(space, 2) | 0;
      if (next <= space) {
        return required;
      }
      _tmp = next;
      continue;
    }
  }
  function _M0MPC16buffer6Buffer4grow(self, required) {
    const new_capacity = _M0FPC16buffer24buffer__growth__capacity(self.data.length, self.len, required);
    const new_data = _M0MPC15array10FixedArray23make__and__blit_2einnerGyE(self.data, new_capacity, 0, self.len, 0, 0);
    self.data = new_data;
  }
  function _M0IPC14uint4UIntPC16buffer6Leb1286output(self, buffer) {
    const required = buffer.len + 5 | 0;
    if (required > buffer.data.length || required < buffer.len) {
      _M0MPC16buffer6Buffer4grow(buffer, required);
    }
    const data = buffer.data;
    let len = buffer.len;
    let _tmp = self;
    while (true) {
      const value = _tmp;
      if (value >>> 0 < 128 >>> 0) {
        data[len] = value & 255;
        len = len + 1 | 0;
        break;
      } else {
        const _tmp$2 = len;
        const _p$3 = value & 127 | 128;
        data[_tmp$2] = _p$3 & 255;
        len = len + 1 | 0;
        _tmp = value >>> 7 | 0;
        continue;
      }
    }
    buffer.len = len;
  }
  function _M0MPC16buffer6Buffer13write__leb128GjE(buffer, value) {
    _M0IPC14uint4UIntPC16buffer6Leb1286output(value, buffer);
  }
  function _M0MPC16buffer6Buffer14Buffer_2einner(capacity) {
    if (capacity >= 0) {
      const data = $makebytes(capacity, 0);
      return new _M0TPC16buffer6Buffer(data, 0);
    } else {
      return $panic("capacity must be non-negative");
    }
  }
  function _M0MPC16buffer6Buffer17write__uint64__be(self, value) {
    if ((self.data.length - self.len | 0) < 8) {
      _M0MPC16buffer6Buffer4grow(self, self.len + 8 | 0);
    }
    const data = self.data;
    const offset = self.len;
    const _p$3 = BigInt.asUintN(64, BigInt.asUintN(64, value) >> BigInt(56 & 63));
    data[offset] = (Number(BigInt.asIntN(32, _p$3)) | 0) & 255;
    const _tmp = offset + 1 | 0;
    const _p$4 = BigInt.asUintN(64, BigInt.asUintN(64, value) >> BigInt(48 & 63));
    data[_tmp] = (Number(BigInt.asIntN(32, _p$4)) | 0) & 255;
    const _tmp$2 = offset + 2 | 0;
    const _p$5 = BigInt.asUintN(64, BigInt.asUintN(64, value) >> BigInt(40 & 63));
    data[_tmp$2] = (Number(BigInt.asIntN(32, _p$5)) | 0) & 255;
    const _tmp$3 = offset + 3 | 0;
    const _p$6 = BigInt.asUintN(64, BigInt.asUintN(64, value) >> BigInt(32 & 63));
    data[_tmp$3] = (Number(BigInt.asIntN(32, _p$6)) | 0) & 255;
    const _tmp$4 = offset + 4 | 0;
    const _p$7 = BigInt.asUintN(64, BigInt.asUintN(64, value) >> BigInt(24 & 63));
    data[_tmp$4] = (Number(BigInt.asIntN(32, _p$7)) | 0) & 255;
    const _tmp$5 = offset + 5 | 0;
    const _p$8 = BigInt.asUintN(64, BigInt.asUintN(64, value) >> BigInt(16 & 63));
    data[_tmp$5] = (Number(BigInt.asIntN(32, _p$8)) | 0) & 255;
    const _tmp$6 = offset + 6 | 0;
    const _p$9 = BigInt.asUintN(64, BigInt.asUintN(64, value) >> BigInt(8 & 63));
    data[_tmp$6] = (Number(BigInt.asIntN(32, _p$9)) | 0) & 255;
    data[offset + 7 | 0] = (Number(BigInt.asIntN(32, value)) | 0) & 255;
    self.len = self.len + 8 | 0;
  }
  function _M0MPC16buffer6Buffer16write__int64__be(self, value) {
    _M0MPC16buffer6Buffer17write__uint64__be(self, value);
  }
  function _M0MPC16buffer6Buffer16write__bytesview(self, value) {
    const val_len = value.end - value.start | 0;
    const required = self.len + val_len | 0;
    if (required > self.data.length || required < self.len) {
      _M0MPC16buffer6Buffer4grow(self, required);
    }
    _M0MPC15array10FixedArray17blit__from__bytes(self.data, self.len, value.buf, value.start, val_len);
    self.len = self.len + val_len | 0;
  }
  function _M0MPC16buffer6Buffer11write__byte(self, value) {
    if (self.len >= self.data.length) {
      _M0MPC16buffer6Buffer4grow(self, self.len + 1 | 0);
    }
    self.data[self.len] = value;
    self.len = self.len + 1 | 0;
  }
  function _M0MPC16buffer6Buffer9to__bytes(self) {
    const _bind$2 = self.data;
    const _bind$3 = self.len;
    const _bind$4 = _bind$2.length;
    const _bind$5 = 0 > _bind$4 ? _bind$4 : 0;
    const _bind$6 = _bind$3 < 0 ? 0 : _bind$3 > _bind$4 ? _bind$4 : _bind$3;
    return _M0MPC15bytes5Bytes11from__array(new _M0TPB9ArrayViewGyE(_bind$2, _bind$5, _bind$6 > _bind$5 ? _bind$6 : _bind$5));
  }
  function _M0MPC14json4Json4JsonGiE(value) {
    return _M0IPC13int3IntPC14json6ToJson8to__json(value);
  }
  function _M0MPC14json4Json4JsonGdE(value) {
    return _M0IPC16double6DoublePC14json6ToJson8to__json(value);
  }
  function _M0IPC14bool4BoolPC14json6ToJson8to__json(self) {
    return self ? _M0DTPC14json4Json4True__ : _M0DTPC14json4Json5False__;
  }
  function _M0IPC13int3IntPC14json6ToJson8to__json(self) {
    const _p$3 = self + 0;
    const _p$4 = undefined;
    return new _M0DTPC14json4Json6Number(_p$3, _p$4);
  }
  function _M0IPC16double6DoublePC14json6ToJson8to__json(self) {
    if (self !== self) {
      const _p$3 = "NaN";
      return new _M0DTPC14json4Json6String(_p$3);
    } else {
      if (self > $i64_reinterpret_f64(9218868437227405311n)) {
        const _p$3 = "Infinity";
        return new _M0DTPC14json4Json6String(_p$3);
      } else {
        if (self < $i64_reinterpret_f64(18442240474082181119n)) {
          const _p$3 = "-Infinity";
          return new _M0DTPC14json4Json6String(_p$3);
        } else {
          const _p$3 = undefined;
          return new _M0DTPC14json4Json6Number(self, _p$3);
        }
      }
    }
  }
  function _M0IPC15array5ArrayPC14json6ToJson8to__jsonGiE(self) {
    const _p$3 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(self.len);
    const _p$4 = self.len;
    const _p$5 = self.buf;
    let _tmp = 0;
    while (true) {
      const _p$6 = _tmp;
      if (_p$6 < _p$4) {
        const _p$7 = _p$5[_p$6];
        const _p$8 = _M0IPC13int3IntPC14json6ToJson8to__json(_p$7);
        _p$3.buf[_p$6] = _p$8;
        _tmp = _p$6 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPC14json4Json5Array(_p$3);
  }
  function _M0IPC15array5ArrayPC14json6ToJson8to__jsonGsE(self) {
    const _p$3 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(self.len);
    const _p$4 = self.len;
    const _p$5 = self.buf;
    let _tmp = 0;
    while (true) {
      const _p$6 = _tmp;
      if (_p$6 < _p$4) {
        const _p$7 = _p$5[_p$6];
        const _p$8 = new _M0DTPC14json4Json6String(_p$7);
        _p$3.buf[_p$6] = _p$8;
        _tmp = _p$6 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPC14json4Json5Array(_p$3);
  }
  function _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRPC14json4JsonE(self) {
    const _p$3 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(self.len);
    const _p$4 = self.len;
    const _p$5 = self.buf;
    let _tmp = 0;
    while (true) {
      const _p$6 = _tmp;
      if (_p$6 < _p$4) {
        const _p$7 = _p$5[_p$6];
        const _p$8 = _p$7;
        _p$3.buf[_p$6] = _p$8;
        _tmp = _p$6 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPC14json4Json5Array(_p$3);
  }
  function _M0FPC14json21first__escape__scalar(str, escape_slash, start, end) {
    let _tmp = start;
    while (true) {
      const i = _tmp;
      if (i < end) {
        const _p$3 = str.charCodeAt(i);
        if (_p$3 === 34 || (_p$3 === 92 || (_p$3 < 32 || escape_slash && _p$3 === 47))) {
          return i;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return end;
  }
  function _M0FPC14json13first__escape(str, escape_slash) {
    return _M0FPC14json21first__escape__scalar(str, escape_slash, 0, str.length);
  }
  function _M0FPC14json13write__escape(buf, code) {
    switch (code) {
      case 34: {
        const _p$3 = "\\\"";
        buf.val = `${buf.val}${_p$3}`;
        return;
      }
      case 92: {
        const _p$4 = "\\\\";
        buf.val = `${buf.val}${_p$4}`;
        return;
      }
      case 47: {
        const _p$5 = "\\/";
        buf.val = `${buf.val}${_p$5}`;
        return;
      }
      case 10: {
        const _p$6 = "\\n";
        buf.val = `${buf.val}${_p$6}`;
        return;
      }
      case 13: {
        const _p$7 = "\\r";
        buf.val = `${buf.val}${_p$7}`;
        return;
      }
      case 8: {
        const _p$8 = "\\b";
        buf.val = `${buf.val}${_p$8}`;
        return;
      }
      case 9: {
        const _p$9 = "\\t";
        buf.val = `${buf.val}${_p$9}`;
        return;
      }
      case 12: {
        const _p$10 = "\\f";
        buf.val = `${buf.val}${_p$10}`;
        return;
      }
      default: {
        const _p$11 = "\\u00";
        buf.val = `${buf.val}${_p$11}`;
        _M0MPB13StringBuilder13write__objectGsE(buf, _M0MPC14byte4Byte7to__hex(code & 255));
        return;
      }
    }
  }
  function _M0FPC14json14write__escaped(buf, str, escape_slash) {
    const first = _M0FPC14json13first__escape(str, escape_slash);
    if (first === str.length) {
      buf.val = `${buf.val}${str}`;
      return undefined;
    }
    let run_start = 0;
    const _bind$2 = str.length;
    let _tmp = first;
    while (true) {
      const i = _tmp;
      if (i < _bind$2) {
        const code = str.charCodeAt(i);
        if (code === 34 || (code === 92 || (code < 32 || escape_slash && code === 47))) {
          const _bind$3 = run_start;
          const _bind$4 = str.length;
          const _bind$5 = _M0MPC16string6String28unsafe__exact__start__offset(str, 0, _bind$4, _bind$3);
          const _bind$6 = _M0MPC16string6String26unsafe__exact__end__offset(str, 0, _bind$5, _bind$4, i);
          _M0IPB13StringBuilderPB6Logger11write__view(buf, new _M0TPC16string10StringView(str, _bind$5, _bind$6));
          _M0FPC14json13write__escape(buf, code);
          run_start = i + 1 | 0;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _bind$3 = run_start;
    const _bind$4 = str.length;
    const _bind$5 = _M0MPC16string6String28unsafe__exact__start__offset(str, 0, _bind$4, _bind$3);
    _M0IPB13StringBuilderPB6Logger11write__view(buf, new _M0TPC16string10StringView(str, _bind$5, _bind$4));
  }
  function _M0FPC14json13write__indent(buf, cache, level, indent) {
    while (true) {
      if (cache.len <= level) {
        if (cache.len >= 1) {
          const _bind$2 = cache.len - 1 | 0;
          const _last = cache.buf[_bind$2];
          _M0MPC15array5Array4pushGRPC16string10StringViewE(cache, `${_last}${_M0MPC16string6String6repeat(" ", indent)}`);
        } else {
          _M0MPC15array5Array4pushGRPC16string10StringViewE(cache, "\n");
        }
        continue;
      } else {
        break;
      }
    }
    if (level < 0 || level >= cache.len) {
      $panic();
    }
    const _p$3 = cache.buf[level];
    buf.val = `${buf.val}${_p$3}`;
  }
  function _M0MPC14json4Json17stringify_2einner(self, escape_slash, indent, replacer) {
    const buf = _M0MPB13StringBuilder21StringBuilder_2einner(0);
    const indent_cache = new _M0TPB5ArrayGsE([], 0);
    const stack = new _M0TPB5ArrayGRPC14json10WriteFrameE([], 0);
    let depth = 0;
    let _tmp = self;
    _L: while (true) {
      const x = _tmp;
      if (x === undefined) {
        if (stack.len === 0) {
          break;
        } else {
          const _bind$2 = stack.len - 1 | 0;
          const _x = stack.buf[_bind$2];
          if (_x.$tag === 0) {
            const _Array = _x;
            const _arr = _Array._0;
            const _i = _Array._1;
            if (_i < _arr.len) {
              if (_i < 0 || _i >= _arr.len) {
                $panic();
              }
              const element = _arr.buf[_i];
              _Array._1 = _i + 1 | 0;
              if (_i > 0) {
                _M0IPB13StringBuilderPB6Logger11write__char(buf, 44);
                if (indent > 0) {
                  _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
                }
              }
              _tmp = element;
              continue;
            } else {
              depth = depth - 1 | 0;
              _M0MPC15array5Array3popGRPC14json10WriteFrameE(stack);
              if (indent > 0) {
                _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
              }
              _M0IPB13StringBuilderPB6Logger11write__char(buf, 93);
              _tmp = undefined;
              continue;
            }
          } else {
            const _Object = _x;
            const _iterator = _Object._0;
            const _first = _Object._1;
            const _bind$3 = _M0MPB4Iter4nextGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(_iterator);
            if (_bind$3 === undefined) {
              depth = depth - 1 | 0;
              _M0MPC15array5Array3popGRPC14json10WriteFrameE(stack);
              if (indent > 0 && !_first) {
                _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
              }
              _M0IPB13StringBuilderPB6Logger11write__char(buf, 125);
              _tmp = undefined;
              continue;
            } else {
              const _Some = _bind$3;
              const _x$2 = _Some;
              const _k = _x$2._0;
              const _v = _x$2._1;
              let v2 = _v;
              if (replacer === undefined) {
              } else {
                const _Some$2 = replacer;
                const _replacer = _Some$2;
                const _func = _replacer.f;
                const _bind$4 = _func(_k, _v);
                if (_bind$4 === undefined) {
                  _tmp = undefined;
                  continue;
                } else {
                  const _Some$3 = _bind$4;
                  const _v$2 = _Some$3;
                  v2 = _v$2;
                }
              }
              if (!_first) {
                _M0IPB13StringBuilderPB6Logger11write__char(buf, 44);
              }
              if (indent > 0) {
                _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
              }
              _M0IPB13StringBuilderPB6Logger11write__char(buf, 34);
              _M0FPC14json14write__escaped(buf, _k, escape_slash);
              const _p$3 = "\":";
              buf.val = `${buf.val}${_p$3}`;
              if (indent > 0) {
                _M0IPB13StringBuilderPB6Logger11write__char(buf, 32);
              }
              _Object._1 = false;
              _tmp = v2;
              continue;
            }
          }
        }
      } else {
        const _Some = x;
        const _value = _Some;
        switch (_value.$tag) {
          case 6: {
            const _Object = _value;
            const _members = _Object._0;
            if (_members.size === 0) {
              const _p$3 = "{}";
              buf.val = `${buf.val}${_p$3}`;
            } else {
              depth = depth + 1 | 0;
              _M0IPB13StringBuilderPB6Logger11write__char(buf, 123);
              _M0MPC15array5Array4pushGRPC16string10StringViewE(stack, new _M0DTPC14json10WriteFrame6Object(_M0MPB3Map4iterGsRPC14json4JsonE(_members), true));
            }
            break;
          }
          case 5: {
            const _Array = _value;
            const _arr = _Array._0;
            if (_arr.len === 0) {
              const _p$3 = "[]";
              buf.val = `${buf.val}${_p$3}`;
            } else {
              depth = depth + 1 | 0;
              _M0IPB13StringBuilderPB6Logger11write__char(buf, 91);
              if (indent > 0) {
                _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
              }
              _M0MPC15array5Array4pushGRPC16string10StringViewE(stack, new _M0DTPC14json10WriteFrame5Array(_arr, 0));
            }
            break;
          }
          case 4: {
            const _String = _value;
            const _s = _String._0;
            _M0IPB13StringBuilderPB6Logger11write__char(buf, 34);
            _M0FPC14json14write__escaped(buf, _s, escape_slash);
            _M0IPB13StringBuilderPB6Logger11write__char(buf, 34);
            break;
          }
          case 3: {
            const _Number = _value;
            const _n = _Number._0;
            const _repr = _Number._1;
            if (_repr === undefined) {
              if (!(_n >= _M0FPB18double__min__value && _n <= _M0FPB18double__max__value)) {
                _tmp = _M0MPC14json4Json4JsonGdE(_n);
                continue _L;
              } else {
                _M0MPB13StringBuilder13write__objectGdE(buf, _n);
              }
            } else {
              const _Some$2 = _repr;
              const _r = _Some$2;
              buf.val = `${buf.val}${_r}`;
            }
            break;
          }
          case 1: {
            const _p$3 = "true";
            buf.val = `${buf.val}${_p$3}`;
            break;
          }
          case 2: {
            const _p$4 = "false";
            buf.val = `${buf.val}${_p$4}`;
            break;
          }
          default: {
            const _p$5 = "null";
            buf.val = `${buf.val}${_p$5}`;
          }
        }
        _tmp = undefined;
        continue;
      }
    }
    return buf.val;
  }
  function _M0MPC15debug4Repr8children(self) {
    let value;
    _L: {
      _L$2: {
        switch (self.$tag) {
          case 0: {
            break _L$2;
          }
          case 1: {
            break _L$2;
          }
          case 2: {
            break _L$2;
          }
          case 3: {
            break _L$2;
          }
          case 4: {
            break _L$2;
          }
          case 5: {
            break _L$2;
          }
          case 6: {
            break _L$2;
          }
          case 15: {
            break _L$2;
          }
          case 17: {
            break _L$2;
          }
          case 7: {
            const _Tuple = self;
            const _xs = _Tuple._0;
            return _xs;
          }
          case 8: {
            const _Array = self;
            const _xs$2 = _Array._0;
            return _xs$2;
          }
          case 9: {
            const _Record = self;
            const _xs$3 = _Record._0;
            return _xs$3;
          }
          case 10: {
            const _Enum = self;
            const _xs$4 = _Enum._1;
            return _xs$4;
          }
          case 11: {
            const _Map = self;
            const _xs$5 = _Map._0;
            return _xs$5;
          }
          case 14: {
            const _Opaque = self;
            const _value = _Opaque._1;
            value = _value;
            break _L;
          }
          case 12: {
            const _RecordField = self;
            const _value$2 = _RecordField._1;
            value = _value$2;
            break _L;
          }
          case 13: {
            const _EnumLabeledArg = self;
            const _value$3 = _EnumLabeledArg._1;
            value = _value$3;
            break _L;
          }
          default: {
            const _MapEntry = self;
            const _key = _MapEntry._0;
            const _value$4 = _MapEntry._1;
            return new _M0TPB5ArrayGRPC15debug4ReprE([_key, _value$4], 2);
          }
        }
      }
      return new _M0TPB5ArrayGRPC15debug4ReprE([], 0);
    }
    return new _M0TPB5ArrayGRPC15debug4ReprE([value], 1);
  }
  function _M0MPC15debug4Repr14with__children(self, children) {
    _L: {
      switch (self.$tag) {
        case 0: {
          break _L;
        }
        case 1: {
          break _L;
        }
        case 2: {
          break _L;
        }
        case 3: {
          break _L;
        }
        case 4: {
          break _L;
        }
        case 5: {
          break _L;
        }
        case 6: {
          break _L;
        }
        case 15: {
          break _L;
        }
        case 17: {
          break _L;
        }
        case 7: {
          return new _M0DTPC15debug4Repr5Tuple(children);
        }
        case 8: {
          return new _M0DTPC15debug4Repr5Array(children);
        }
        case 9: {
          return new _M0DTPC15debug4Repr6Record(children);
        }
        case 10: {
          const _Enum = self;
          const _name = _Enum._0;
          return new _M0DTPC15debug4Repr4Enum(_name, children);
        }
        case 11: {
          return new _M0DTPC15debug4Repr3Map(children);
        }
        case 12: {
          const _RecordField = self;
          const _name$2 = _RecordField._0;
          if (children.len === 1) {
            const _value = children.buf[0];
            return new _M0DTPC15debug4Repr11RecordField(_name$2, _value);
          } else {
            return new _M0DTPC15debug4Repr11RecordField(_name$2, _M0DTPC15debug4Repr7Omitted__);
          }
        }
        case 13: {
          const _EnumLabeledArg = self;
          const _label = _EnumLabeledArg._0;
          if (children.len === 1) {
            const _value = children.buf[0];
            return new _M0DTPC15debug4Repr14EnumLabeledArg(_label, _value);
          } else {
            return new _M0DTPC15debug4Repr14EnumLabeledArg(_label, _M0DTPC15debug4Repr7Omitted__);
          }
        }
        case 16: {
          if (children.len === 2) {
            const _key = children.buf[0];
            const _value = children.buf[1];
            return new _M0DTPC15debug4Repr8MapEntry(_key, _value);
          } else {
            return new _M0DTPC15debug4Repr8MapEntry(_M0DTPC15debug4Repr7Omitted__, _M0DTPC15debug4Repr7Omitted__);
          }
        }
        default: {
          const _Opaque = self;
          const _name$3 = _Opaque._0;
          if (children.len === 1) {
            const _value = children.buf[0];
            return new _M0DTPC15debug4Repr6Opaque(_name$3, _value);
          } else {
            return new _M0DTPC15debug4Repr6Opaque(_name$3, _M0DTPC15debug4Repr7Omitted__);
          }
        }
      }
    }
    return self;
  }
  function _M0MPC15debug4Repr4ctor(name, args) {
    const _p$3 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(args.len);
    const _p$4 = args.len;
    const _p$5 = args.buf;
    let _tmp = 0;
    while (true) {
      const _p$6 = _tmp;
      if (_p$6 < _p$4) {
        const _p$7 = _p$5[_p$6];
        const _p$8 = _p$7._0;
        const _p$9 = _p$7._1;
        let _p$10;
        if (_p$8 === undefined) {
          _p$10 = _p$9;
        } else {
          const _p$11 = _p$8;
          const _p$12 = _p$11;
          _p$10 = new _M0DTPC15debug4Repr14EnumLabeledArg(_p$12, _p$9);
        }
        _p$3.buf[_p$6] = _p$10;
        _tmp = _p$6 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPC15debug4Repr4Enum(name, _p$3);
  }
  function _M0MPC15debug4Repr7shallow(self) {
    return _M0MPC15debug4Repr14with__children(self, new _M0TPB5ArrayGRPC15debug4ReprE([], 0));
  }
  function _M0IPC15debug13ContentParensPB3Add3add(self, other) {
    return new _M0TPC15debug13ContentParens(self.size + other.size | 0, _M0IPC15array5ArrayPB3Add3addGsE(self.lines, other.lines));
  }
  function _M0FPC15debug14empty__content() {
    return new _M0TPC15debug7Content(0, new _M0TPB5ArrayGsE([], 0), false);
  }
  function _M0FPC15debug8verbatim(x) {
    return new _M0TPC15debug13ContentParens(1, new _M0TPB5ArrayGsE([x], 1));
  }
  function _M0FPC15debug15content__parens(size, lines) {
    return new _M0TPC15debug13ContentParens(size, lines);
  }
  function _M0FPC15debug12leaf_2einner(x, needs_parens) {
    return new _M0TPC15debug7Content(1, new _M0TPB5ArrayGsE([x], 1), needs_parens);
  }
  function _M0FPC15debug11with__lines(r, f) {
    return new _M0TPC15debug13ContentParens(r.size, f(r.lines));
  }
  function _M0MPC15debug7Content20with__lines__content(r, f) {
    return new _M0TPC15debug7Content(r.size, f(r.lines), r.needs_parens);
  }
  function _M0FPC15debug15surround__lines(start, finish, lines) {
    if (lines.len === 0) {
      return new _M0TPB5ArrayGsE([`${start}${finish}`], 1);
    } else {
      if (lines.len === 1) {
        const _item = lines.buf[0];
        const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
        _M0MPB13StringBuilder13write__objectGsE(_string_builder, start);
        _M0MPB13StringBuilder13write__objectGsE(_string_builder, _item);
        _M0MPB13StringBuilder13write__objectGsE(_string_builder, finish);
        return new _M0TPB5ArrayGsE([_string_builder.val], 1);
      } else {
        const _first = lines.buf[0];
        const _bind$2 = lines.len - 1 | 0;
        const _last = lines.buf[_bind$2];
        const _x = new _M0TPB9ArrayViewGsE(lines.buf, 1, lines.len - 1 | 0);
        const _self = new _M0TPB5ArrayGsE([], 0);
        _M0MPC15array5Array4pushGRPC16string10StringViewE(_self, `${start}${_first}`);
        _M0MPC15array5Array10push__iterGsE(_self, _M0MPC15array9ArrayView4iterGsE(_x));
        _M0MPC15array5Array4pushGRPC16string10StringViewE(_self, `${_last}${finish}`);
        return _self;
      }
    }
  }
  function _M0FPC15debug8surround(start, finish, r) {
    return _M0FPC15debug11with__lines(r, (lines) => _M0FPC15debug15surround__lines(start, finish, lines));
  }
  function _M0MPC15debug7Content8no__wrap(c) {
    return new _M0TPC15debug13ContentParens(c.size, c.lines);
  }
  function _M0FPC15debug6parens(r) {
    return new _M0TPC15debug7Content(r.size, r.lines, true);
  }
  function _M0FPC15debug10no__parens(r) {
    return new _M0TPC15debug7Content(r.size, r.lines, false);
  }
  function _M0FPC15debug15compact__middle(middle) {
    const _acc = new _M0TPB5ArrayGRPC16string10StringViewE([], 0);
    const _bind$2 = middle.end - middle.start | 0;
    let parts;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const m = middle.buf[middle.start + _ | 0];
        const _bind$3 = _M0MPC16string6String4trim(m, undefined);
        if (_M0IP016_24default__implPB2Eq10not__equalGRPC16string10StringViewE(_bind$3, _M0FPC15debug15compact__middleN6recordS3135)) {
          _M0MPC15array5Array4pushGRPC16string10StringViewE(_acc, _bind$3);
        }
        _tmp = _ + 1 | 0;
        continue;
      } else {
        parts = _acc;
        break;
      }
    }
    const joined0 = _M0MPC15array5Array4joinGRPC16string10StringViewE(parts, _M0FPC15debug15compact__middleN6recordS3136);
    return _M0MPC16option6Option10unwrap__orGRPC16string10StringViewE(_M0MPC16string6String13strip__suffix(joined0, _M0FPC15debug15compact__middleN6recordS3137), new _M0TPC16string10StringView(joined0, 0, joined0.length));
  }
  function _M0FPC15debug14compact__lines(lines) {
    if (lines.len === 0) {
      return new _M0TPB5ArrayGsE([], 0);
    } else {
      if (lines.len === 1) {
        const _x = lines.buf[0];
        return new _M0TPB5ArrayGsE([_x], 1);
      } else {
        const _first = lines.buf[0];
        const _bind$2 = lines.len - 1 | 0;
        const _last = lines.buf[_bind$2];
        const _bind$3 = lines.buf;
        const _bind$4 = lines.len - 1 | 0;
        const _x = new _M0TPB9ArrayViewGsE(_bind$3, 1, _bind$4);
        if (_first === "[" && _last === "]" || _first === "{" && _last === "}") {
          const joined = _M0FPC15debug15compact__middle(_x);
          if (_first === "{") {
            const s1 = _M0MPC16option6Option10unwrap__orGRPC16string10StringViewE(_M0MPC16string10StringView13strip__prefix(joined, _M0FPC15debug14compact__linesN6recordS3147), joined);
            const inner = _M0MPC16option6Option10unwrap__orGRPC16string10StringViewE(_M0MPC16string10StringView13strip__suffix(s1, _M0FPC15debug14compact__linesN6recordS3148), s1);
            if (_M0IPC16string10StringViewPB2Eq5equal(inner, _M0FPC15debug14compact__linesN6recordS3149)) {
              return new _M0TPB5ArrayGsE(["{}"], 1);
            } else {
              const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
              const _p$3 = "{ ";
              _string_builder.val = `${_string_builder.val}${_p$3}`;
              _M0MPB13StringBuilder13write__objectGRPC16string10StringViewE(_string_builder, inner);
              const _p$4 = " }";
              _string_builder.val = `${_string_builder.val}${_p$4}`;
              return new _M0TPB5ArrayGsE([_string_builder.val], 1);
            }
          } else {
            const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
            const _p$3 = "[";
            _string_builder.val = `${_string_builder.val}${_p$3}`;
            _M0MPB13StringBuilder13write__objectGRPC16string10StringViewE(_string_builder, joined);
            const _p$4 = "]";
            _string_builder.val = `${_string_builder.val}${_p$4}`;
            return new _M0TPB5ArrayGsE([_string_builder.val], 1);
          }
        } else {
          if (_M0MPC16string6String11has__suffix(_first, _M0FPC15debug14compact__linesN6recordS3150) && _last === ")") {
            const joined = _M0FPC15debug15compact__middle(_x);
            const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
            _M0MPB13StringBuilder13write__objectGsE(_string_builder, _first);
            _M0MPB13StringBuilder13write__objectGRPC16string10StringViewE(_string_builder, joined);
            _M0MPB13StringBuilder13write__objectGsE(_string_builder, _last);
            return new _M0TPB5ArrayGsE([_string_builder.val], 1);
          } else {
            const parts = new _M0TPB5ArrayGRPC16string10StringViewE([new _M0TPC16string10StringView(_first, 0, _first.length)], 1);
            const _bind$5 = _bind$4 - 1 | 0;
            let _tmp = 0;
            while (true) {
              const _ = _tmp;
              if (_ < _bind$5) {
                const m = _bind$3[1 + _ | 0];
                _M0MPC15array5Array4pushGRPC16string10StringViewE(parts, _M0MPC16string6String4trim(m, undefined));
                _tmp = _ + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            _M0MPC15array5Array4pushGRPC16string10StringViewE(parts, _M0MPC16string6String4trim(_last, undefined));
            return new _M0TPB5ArrayGsE([_M0MPC15array5Array4joinGRPC16string10StringViewE(parts, _M0FPC15debug14compact__linesN6recordS3151)], 1);
          }
        }
      }
    }
  }
  function _M0MPC15debug7Content7compact(r) {
    return _M0MPC15debug7Content20with__lines__content(r, _M0FPC15debug14compact__lines);
  }
  function _M0FPC15debug6indent(prefix, r) {
    return _M0FPC15debug11with__lines(r, (lines) => {
      const _p$3 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(lines.len);
      const _p$4 = lines.len;
      const _p$5 = lines.buf;
      let _tmp = 0;
      while (true) {
        const _p$6 = _tmp;
        if (_p$6 < _p$4) {
          const _p$7 = _p$5[_p$6];
          const _p$8 = `${prefix}${_p$7}`;
          _p$3.buf[_p$6] = _p$8;
          _tmp = _p$6 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      return _p$3;
    });
  }
  function _M0FPC15debug14indent__spaces(n, r) {
    return _M0FPC15debug6indent(_M0MPC16string6String6repeat(" ", n), r);
  }
  function _M0FPC15debug21push__indented__items(out, indent_by, contents) {
    const _bind$2 = contents.len;
    const _bind$3 = contents.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const item = _bind$3[_];
        const _p$3 = new _M0TPB5ArrayGsE([], 0);
        const _p$4 = item.len;
        const _p$5 = item.buf;
        let item_lines;
        let _tmp$2 = 0;
        while (true) {
          const _p$6 = _tmp$2;
          if (_p$6 < _p$4) {
            const _p$7 = _p$5[_p$6];
            const _p$8 = "";
            if (!(_p$7 === _p$8)) {
              _M0MPC15array5Array4pushGRPC16string10StringViewE(_p$3, _p$7);
            }
            _tmp$2 = _p$6 + 1 | 0;
            continue;
          } else {
            item_lines = _p$3;
            break;
          }
        }
        if (item_lines.len === 0) {
        } else {
          if (item_lines.len === 1) {
            const _x = item_lines.buf[0];
            _M0MPC15array5Array4pushGRPC16string10StringViewE(out, `${_M0MPC16string6String6repeat(" ", indent_by)}${_x},`);
          } else {
            const _first = item_lines.buf[0];
            const _bind$4 = item_lines.len - 1 | 0;
            const _last = item_lines.buf[_bind$4];
            const _x_buf = item_lines.buf;
            const _x_end = item_lines.len - 1 | 0;
            _M0MPC15array5Array4pushGRPC16string10StringViewE(out, `${_M0MPC16string6String6repeat(" ", indent_by)}${_first}`);
            const _bind$5 = _x_end - 1 | 0;
            let _tmp$3 = 0;
            while (true) {
              const _$2 = _tmp$3;
              if (_$2 < _bind$5) {
                const mid = _x_buf[1 + _$2 | 0];
                _M0MPC15array5Array4pushGRPC16string10StringViewE(out, `${_M0MPC16string6String6repeat(" ", indent_by)}${mid}`);
                _tmp$3 = _$2 + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            _M0MPC15array5Array4pushGRPC16string10StringViewE(out, `${_M0MPC16string6String6repeat(" ", indent_by)}${_last},`);
          }
        }
        _tmp = _ + 1 | 0;
        continue;
      } else {
        return;
      }
    }
  }
  function _M0FPC15debug19bracket__seq__lines(open, close, indent_by, contents) {
    if (contents.len === 0) {
      return new _M0TPB5ArrayGsE([`${open}${close}`], 1);
    } else {
      if (contents.len === 1) {
        const _item = contents.buf[0];
        if (_item.len > 1) {
          const lines = _M0FPC15debug14indent__spaces(indent_by, new _M0TPC15debug13ContentParens(0, _item)).lines;
          if (!(lines.len === 0)) {
            const last_i = lines.len - 1 | 0;
            if (last_i < 0 || last_i >= lines.len) {
              $panic();
            }
            const _bind$2 = `${lines.buf[last_i]},`;
            if (last_i < 0 || last_i >= lines.len) {
              $panic();
            }
            lines.buf[last_i] = _bind$2;
          }
          const _self = new _M0TPB5ArrayGsE([], 0);
          _M0MPC15array5Array4pushGRPC16string10StringViewE(_self, open);
          _M0MPC15array5Array10push__iterGsE(_self, _M0MPC15array5Array4iterGsE(lines));
          _M0MPC15array5Array4pushGRPC16string10StringViewE(_self, close);
          return _self;
        } else {
          const inner = _M0FPC15debug14compact__lines(_item);
          if (inner.len === 0) {
            return new _M0TPB5ArrayGsE([`${open}${close}`], 1);
          } else {
            if (inner.len === 1) {
              const _x = inner.buf[0];
              if (open === "{" && close === "}") {
                const inner$2 = _M0MPC16string6String4trim(_x, undefined);
                if (_M0IPC16string10StringViewPB2Eq5equal(inner$2, _M0FPC15debug19bracket__seq__linesN6recordS3199)) {
                  return new _M0TPB5ArrayGsE(["{}"], 1);
                } else {
                  const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
                  const _p$3 = "{ ";
                  _string_builder.val = `${_string_builder.val}${_p$3}`;
                  _M0MPB13StringBuilder13write__objectGRPC16string10StringViewE(_string_builder, inner$2);
                  const _p$4 = " }";
                  _string_builder.val = `${_string_builder.val}${_p$4}`;
                  return new _M0TPB5ArrayGsE([_string_builder.val], 1);
                }
              } else {
                const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
                _M0MPB13StringBuilder13write__objectGsE(_string_builder, open);
                _M0MPB13StringBuilder13write__objectGsE(_string_builder, _x);
                _M0MPB13StringBuilder13write__objectGsE(_string_builder, close);
                return new _M0TPB5ArrayGsE([_string_builder.val], 1);
              }
            } else {
              const _self = new _M0TPB5ArrayGsE([], 0);
              _M0MPC15array5Array4pushGRPC16string10StringViewE(_self, open);
              _M0MPC15array5Array10push__iterGsE(_self, _M0MPC15array5Array4iterGsE(_M0FPC15debug14indent__spaces(indent_by, new _M0TPC15debug13ContentParens(0, _item)).lines));
              _M0MPC15array5Array4pushGRPC16string10StringViewE(_self, close);
              return _self;
            }
          }
        }
      } else {
        const out = new _M0TPB5ArrayGsE([open], 1);
        _M0FPC15debug21push__indented__items(out, indent_by, contents);
        _M0MPC15array5Array4pushGRPC16string10StringViewE(out, close);
        return out;
      }
    }
  }
  function _M0FPC15debug17comma__seq__lines(begin, end, contents) {
    if (begin === "[" && end === "]") {
      return _M0FPC15debug19bracket__seq__lines("[", "]", 2, contents);
    } else {
      if (begin === "{" && end === "}") {
        return _M0FPC15debug19bracket__seq__lines("{", "}", 2, contents);
      } else {
        if (begin === "" && end === "") {
          let lines;
          if (contents.len === 0) {
            lines = new _M0TPB5ArrayGsE([`${begin}${end}`], 1);
          } else {
            if (contents.len === 1) {
              const _item = contents.buf[0];
              lines = _M0FPC15debug15surround__lines(begin, end, _item);
            } else {
              const _first = contents.buf[0];
              const _bind$2 = contents.len - 1 | 0;
              const _last = contents.buf[_bind$2];
              const _x_buf = contents.buf;
              const _x_end = contents.len - 1 | 0;
              const space = _M0MPC16string6String6repeat(" ", begin.length);
              const middle_lines = new _M0TPB5ArrayGsE([], 0);
              const _bind$3 = _x_end - 1 | 0;
              let _tmp = 0;
              while (true) {
                const _ = _tmp;
                if (_ < _bind$3) {
                  const item = _x_buf[1 + _ | 0];
                  const _bind$4 = _M0FPC15debug15surround__lines(space, ",", item);
                  _M0MPC15array5Array6appendGsE(middle_lines, new _M0TPB9ArrayViewGsE(_bind$4.buf, 0, _bind$4.len));
                  _tmp = _ + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
              const _self = new _M0TPB5ArrayGsE([], 0);
              _M0MPC15array5Array10push__iterGsE(_self, _M0MPC15array5Array4iterGsE(_M0FPC15debug15surround__lines(begin, ",", _first)));
              _M0MPC15array5Array10push__iterGsE(_self, _M0MPC15array5Array4iterGsE(middle_lines));
              _M0MPC15array5Array10push__iterGsE(_self, _M0MPC15array5Array4iterGsE(_M0FPC15debug15surround__lines(space, end, _last)));
              lines = _self;
            }
          }
          const _p$3 = new _M0TPB5ArrayGsE([], 0);
          const _p$4 = lines.len;
          const _p$5 = lines.buf;
          let _tmp = 0;
          while (true) {
            const _p$6 = _tmp;
            if (_p$6 < _p$4) {
              const _p$7 = _p$5[_p$6];
              const _p$8 = "";
              if (!(_p$7 === _p$8)) {
                _M0MPC15array5Array4pushGRPC16string10StringViewE(_p$3, _p$7);
              }
              _tmp = _p$6 + 1 | 0;
              continue;
            } else {
              return _p$3;
            }
          }
        } else {
          if (contents.len === 0) {
            return new _M0TPB5ArrayGsE([`${begin}${end}`], 1);
          } else {
            if (contents.len === 1) {
              const _item = contents.buf[0];
              const _p$3 = new _M0TPB5ArrayGsE([], 0);
              const _p$4 = _item.len;
              const _p$5 = _item.buf;
              let item_lines;
              let _tmp = 0;
              while (true) {
                const _p$6 = _tmp;
                if (_p$6 < _p$4) {
                  const _p$7 = _p$5[_p$6];
                  const _p$8 = "";
                  if (!(_p$7 === _p$8)) {
                    _M0MPC15array5Array4pushGRPC16string10StringViewE(_p$3, _p$7);
                  }
                  _tmp = _p$6 + 1 | 0;
                  continue;
                } else {
                  item_lines = _p$3;
                  break;
                }
              }
              if (item_lines.len === 0) {
                return new _M0TPB5ArrayGsE([`${begin}${end}`], 1);
              } else {
                if (item_lines.len === 1) {
                  const _x = item_lines.buf[0];
                  const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
                  _M0MPB13StringBuilder13write__objectGsE(_string_builder, begin);
                  _M0MPB13StringBuilder13write__objectGsE(_string_builder, _x);
                  _M0MPB13StringBuilder13write__objectGsE(_string_builder, end);
                  return new _M0TPB5ArrayGsE([_string_builder.val], 1);
                } else {
                  const _bind$2 = item_lines.len - 1 | 0;
                  const _last_line = item_lines.buf[_bind$2];
                  const _x = new _M0TPB9ArrayViewGsE(item_lines.buf, 0, item_lines.len - 1 | 0);
                  const _self = new _M0TPB5ArrayGsE([], 0);
                  _M0MPC15array5Array4pushGRPC16string10StringViewE(_self, begin);
                  const _p$6 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(_x.end - _x.start | 0);
                  const _p$7 = _x.end - _x.start | 0;
                  let _tmp$2 = 0;
                  while (true) {
                    const _p$8 = _tmp$2;
                    if (_p$8 < _p$7) {
                      const _p$9 = _x.buf[_x.start + _p$8 | 0];
                      const _p$10 = `${_M0MPC16string6String6repeat(" ", 2)}${_p$9}`;
                      _p$6.buf[_p$8] = _p$10;
                      _tmp$2 = _p$8 + 1 | 0;
                      continue;
                    } else {
                      break;
                    }
                  }
                  _M0MPC15array5Array10push__iterGsE(_self, _M0MPC15array5Array4iterGsE(_p$6));
                  _M0MPC15array5Array4pushGRPC16string10StringViewE(_self, `${_M0MPC16string6String6repeat(" ", 2)}${_last_line},`);
                  _M0MPC15array5Array4pushGRPC16string10StringViewE(_self, end);
                  return _self;
                }
              }
            } else {
              const out = new _M0TPB5ArrayGsE([begin], 1);
              _M0FPC15debug21push__indented__items(out, 2, contents);
              _M0MPC15array5Array4pushGRPC16string10StringViewE(out, end);
              return out;
            }
          }
        }
      }
    }
  }
  function _M0FPC15debug10comma__seq(begin, end, contents) {
    const _bind$2 = contents.len;
    const _bind$3 = contents.buf;
    let _tmp = 0;
    let _tmp$2 = 0;
    while (true) {
      const _ = _tmp;
      const size = _tmp$2;
      if (_ < _bind$2) {
        const c = _bind$3[_];
        _tmp = _ + 1 | 0;
        _tmp$2 = size + c.size | 0;
        continue;
      } else {
        const _p$3 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(contents.len);
        const _p$4 = contents.len;
        const _p$5 = contents.buf;
        let _tmp$3 = 0;
        while (true) {
          const _p$6 = _tmp$3;
          if (_p$6 < _p$4) {
            const _p$7 = _p$5[_p$6];
            const _p$8 = _p$7.lines;
            _p$3.buf[_p$6] = _p$8;
            _tmp$3 = _p$6 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        return new _M0TPC15debug7Content(size, _M0FPC15debug17comma__seq__lines(begin, end, _p$3), false);
      }
    }
  }
  function _M0FPC15debug14print__content(r) {
    return _M0MPC15array5Array4joinGsE(r.lines, _M0FPC15debug14print__contentN6recordS3256);
  }
  function _M0FPC15debug14with__resizing(threshold, rendered_children) {
    if (threshold <= 0) {
      return rendered_children;
    } else {
      const compacted = _M0MPC15debug7Content7compact(rendered_children);
      const _p$3 = compacted.lines;
      let _tmp;
      let _p$4;
      _L: {
        _L$2: {
          const _p$5 = _p$3.len;
          const _p$6 = _p$3.buf;
          let _tmp$2 = 0;
          while (true) {
            const _p$7 = _tmp$2;
            if (_p$7 < _p$5) {
              const _p$8 = _p$6[_p$7];
              if (!(_p$8.length <= threshold)) {
                _p$4 = false;
                break _L$2;
              }
              _tmp$2 = _p$7 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          _tmp = true;
          break _L;
        }
        _tmp = _p$4;
      }
      if (_tmp) {
        return compacted;
      } else {
        return rendered_children;
      }
    }
  }
  function _M0MPC15debug4Repr17info__adds__depth(info) {
    let _tmp;
    switch (info.$tag) {
      case 12: {
        _tmp = true;
        break;
      }
      case 13: {
        _tmp = true;
        break;
      }
      case 16: {
        _tmp = true;
        break;
      }
      default: {
        _tmp = false;
      }
    }
    return !_tmp;
  }
  function _M0MPC15debug4Repr19prune__info_2einnerN2goS3263(replacement, d, node) {
    const children = _M0MPC15debug4Repr8children(node);
    if (d <= 0) {
      if (children.len === 0) {
        return node;
      } else {
        if (!_M0MPC15debug4Repr17info__adds__depth(node)) {
          const _p$3 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(children.len);
          const _p$4 = children.len;
          const _p$5 = children.buf;
          let _tmp = 0;
          while (true) {
            const _p$6 = _tmp;
            if (_p$6 < _p$4) {
              const _p$7 = _p$5[_p$6];
              const _p$8 = _M0MPC15debug4Repr19prune__info_2einnerN2goS3263(replacement, d, _p$7);
              _p$3.buf[_p$6] = _p$8;
              _tmp = _p$6 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          return _M0MPC15debug4Repr14with__children(node, _p$3);
        } else {
          return replacement;
        }
      }
    } else {
      if (children.len === 0) {
        return node;
      } else {
        const next_depth = _M0MPC15debug4Repr17info__adds__depth(node) ? d - 1 | 0 : d;
        const _p$3 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(children.len);
        const _p$4 = children.len;
        const _p$5 = children.buf;
        let _tmp = 0;
        while (true) {
          const _p$6 = _tmp;
          if (_p$6 < _p$4) {
            const _p$7 = _p$5[_p$6];
            const _p$8 = _M0MPC15debug4Repr19prune__info_2einnerN2goS3263(replacement, next_depth, _p$7);
            _p$3.buf[_p$6] = _p$8;
            _tmp = _p$6 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        return _M0MPC15debug4Repr14with__children(node, _p$3);
      }
    }
  }
  function _M0MPC15debug4Repr19prune__info_2einner(self, replacement, max_depth) {
    if (max_depth === undefined) {
      return self;
    } else {
      const _Some = max_depth;
      const _depth = _Some;
      return _M0MPC15debug4Repr19prune__info_2einnerN2goS3263(replacement, 1 > _depth ? 1 : _depth, self);
    }
  }
  function _M0MPC15debug4Repr11prune__info(self, replacement$46$opt, max_depth) {
    let replacement;
    if (replacement$46$opt === undefined) {
      replacement = _M0DTPC15debug4Repr7Omitted__;
    } else {
      const _Some = replacement$46$opt;
      replacement = _Some;
    }
    return _M0MPC15debug4Repr19prune__info_2einner(self, replacement, max_depth);
  }
  function _M0FPC15debug17is__unquoted__key(key) {
    const _target_227_end = key.length;
    let _cursor_228 = 0;
    let _accept_state_231 = -1;
    let _match_end_232 = -1;
    let _labelled_block_result;
    _L: {
      if (_cursor_228 < _target_227_end) {
        let _labelled_block_result$2;
        _L$2: {
          const _next_char_237 = key.charCodeAt(_cursor_228);
          _cursor_228 = _cursor_228 + 1 | 0;
          if (_next_char_237 < 96) {
            if (_next_char_237 < 95) {
              _labelled_block_result = undefined;
              break _L;
            } else {
              _labelled_block_result$2 = undefined;
              break _L$2;
            }
          } else {
            if (_next_char_237 > 96) {
              if (_next_char_237 < 123) {
                _labelled_block_result$2 = undefined;
                break _L$2;
              } else {
                _labelled_block_result = undefined;
                break _L;
              }
            } else {
              _labelled_block_result = undefined;
              break _L;
            }
          }
        }
        while (true) {
          if (_cursor_228 < _target_227_end) {
            let _labelled_block_result$3;
            _L$3: {
              const _next_char_235 = key.charCodeAt(_cursor_228);
              _cursor_228 = _cursor_228 + 1 | 0;
              if (_next_char_235 < 91) {
                if (_next_char_235 < 58) {
                  if (_next_char_235 < 48) {
                    _labelled_block_result = undefined;
                    break _L;
                  } else {
                    _labelled_block_result$3 = undefined;
                    break _L$3;
                  }
                } else {
                  if (_next_char_235 > 64) {
                    _labelled_block_result$3 = undefined;
                    break _L$3;
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                }
              } else {
                if (_next_char_235 > 94) {
                  if (_next_char_235 < 97) {
                    if (_next_char_235 < 96) {
                      _labelled_block_result$3 = undefined;
                      break _L$3;
                    } else {
                      _labelled_block_result = undefined;
                      break _L;
                    }
                  } else {
                    if (_next_char_235 > 122) {
                      _labelled_block_result = undefined;
                      break _L;
                    } else {
                      _labelled_block_result$3 = undefined;
                      break _L$3;
                    }
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              }
            }
            continue;
          } else {
            _accept_state_231 = 0;
            _match_end_232 = _cursor_228;
            _labelled_block_result = undefined;
            break _L;
          }
        }
      } else {
        _labelled_block_result = undefined;
        break _L;
      }
    }
    const _bind$2 = _accept_state_231;
    let _bind$3;
    if (_bind$2 === 0) {
      _bind$3 = undefined;
    } else {
      _bind$3 = -1;
    }
    return !(_bind$3 === -1);
  }
  function _M0FPC15debug20pretty__print__label(name) {
    return _M0FPC15debug17is__unquoted__key(name) ? name : _M0MPC16string6String14escape_2einner(name, true);
  }
  function _M0MPC15debug4Repr13pretty__print(self, children) {
    switch (self.$tag) {
      case 0: {
        return _M0FPC15debug10comma__seq("(", ")", new _M0TPB5ArrayGRPC15debug13ContentParensE([], 0));
      }
      case 1: {
        const _Integer = self;
        const _s = _Integer._0;
        let _tmp;
        if (_s.length >= 1) {
          const _x = _s.charCodeAt(0);
          if (_x === 45) {
            _tmp = 1;
          } else {
            _tmp = 0;
          }
        } else {
          _tmp = 0;
        }
        return _M0FPC15debug10no__parens(_M0FPC15debug15content__parens(_tmp, new _M0TPB5ArrayGsE([_s], 1)));
      }
      case 2: {
        const _DoubleLit = self;
        const _x = _DoubleLit._0;
        const needs_parens = 1 / _x < 0;
        return _M0FPC15debug12leaf_2einner(String(_x), needs_parens);
      }
      case 3: {
        const _FloatLit = self;
        const _x$2 = _FloatLit._0;
        const needs_parens$2 = Math.fround(Math.fround(1) / _x$2) < Math.fround(0);
        return _M0FPC15debug12leaf_2einner(_M0IPC15float5FloatPB4Show10to__string(_x$2), needs_parens$2);
      }
      case 4: {
        const _BoolLit = self;
        const _x$3 = _BoolLit._0;
        return _M0FPC15debug12leaf_2einner(_x$3 ? "true" : "false", false);
      }
      case 5: {
        const _CharLit = self;
        const _x$4 = _CharLit._0;
        return _M0FPC15debug12leaf_2einner(_M0MPC14char4Char14escape_2einner(_x$4, true), false);
      }
      case 6: {
        const _StringLit = self;
        const _x$5 = _StringLit._0;
        return _M0FPC15debug10no__parens(_M0FPC15debug8verbatim(_M0MPC16string6String14escape_2einner(_x$5, true)));
      }
      case 7: {
        const _p$3 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(children.len);
        const _p$4 = children.len;
        const _p$5 = children.buf;
        let _tmp$2 = 0;
        while (true) {
          const _p$6 = _tmp$2;
          if (_p$6 < _p$4) {
            const _p$7 = _p$5[_p$6];
            const _p$8 = _M0MPC15debug7Content8no__wrap(_p$7);
            _p$3.buf[_p$6] = _p$8;
            _tmp$2 = _p$6 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        return _M0FPC15debug10comma__seq("(", ")", _p$3);
      }
      case 10: {
        const _Enum = self;
        const _name = _Enum._0;
        if (children.len === 0) {
          return _M0FPC15debug10no__parens(_M0FPC15debug8verbatim(_name));
        } else {
          if (_name === "Tuple") {
            const _p$6 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(children.len);
            const _p$7 = children.len;
            const _p$8 = children.buf;
            let _tmp$3 = 0;
            while (true) {
              const _p$9 = _tmp$3;
              if (_p$9 < _p$7) {
                const _p$10 = _p$8[_p$9];
                const _p$11 = _M0MPC15debug7Content8no__wrap(_p$10);
                _p$6.buf[_p$9] = _p$11;
                _tmp$3 = _p$9 + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            return _M0FPC15debug10comma__seq("(", ")", _p$6);
          } else {
            const _tmp$3 = `${_name}(`;
            const _p$6 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(children.len);
            const _p$7 = children.len;
            const _p$8 = children.buf;
            let _tmp$4 = 0;
            while (true) {
              const _p$9 = _tmp$4;
              if (_p$9 < _p$7) {
                const _p$10 = _p$8[_p$9];
                const _p$11 = _M0MPC15debug7Content8no__wrap(_p$10);
                _p$6.buf[_p$9] = _p$11;
                _tmp$4 = _p$9 + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            return _M0FPC15debug10comma__seq(_tmp$3, ")", _p$6);
          }
        }
      }
      case 8: {
        const _p$6 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(children.len);
        const _p$7 = children.len;
        const _p$8 = children.buf;
        let _tmp$3 = 0;
        while (true) {
          const _p$9 = _tmp$3;
          if (_p$9 < _p$7) {
            const _p$10 = _p$8[_p$9];
            const _p$11 = _M0MPC15debug7Content8no__wrap(_p$10);
            _p$6.buf[_p$9] = _p$11;
            _tmp$3 = _p$9 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        return _M0FPC15debug10comma__seq("[", "]", _p$6);
      }
      case 9: {
        const _p$9 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(children.len);
        const _p$10 = children.len;
        const _p$11 = children.buf;
        let _tmp$4 = 0;
        while (true) {
          const _p$12 = _tmp$4;
          if (_p$12 < _p$10) {
            const _p$13 = _p$11[_p$12];
            const _p$14 = _M0MPC15debug7Content8no__wrap(_p$13);
            _p$9.buf[_p$12] = _p$14;
            _tmp$4 = _p$12 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        return _M0FPC15debug10comma__seq("{", "}", _p$9);
      }
      case 14: {
        const _Opaque = self;
        const _name$2 = _Opaque._0;
        if (children.len === 0) {
          return _M0FPC15debug10no__parens(_M0FPC15debug8surround("<", ">", _M0FPC15debug8verbatim(_name$2)));
        } else {
          const _tmp$5 = _M0FPC15debug8verbatim(`${_name$2}:`);
          const _p$12 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(children.len);
          const _p$13 = children.len;
          const _p$14 = children.buf;
          let _tmp$6 = 0;
          while (true) {
            const _p$15 = _tmp$6;
            if (_p$15 < _p$13) {
              const _p$16 = _p$14[_p$15];
              const _p$17 = _M0MPC15debug7Content8no__wrap(_p$16);
              _p$12.buf[_p$15] = _p$17;
              _tmp$6 = _p$15 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          const body = _M0IPC15debug13ContentParensPB3Add3add(_tmp$5, _M0FPC15debug6indent("  ", _M0MPC15debug7Content8no__wrap(_M0FPC15debug10comma__seq("", "", _p$12))));
          return _M0FPC15debug10no__parens(_M0FPC15debug8surround("<", ">", body));
        }
      }
      case 15: {
        const _Literal = self;
        const _str = _Literal._0;
        return _M0FPC15debug10no__parens(_M0FPC15debug8verbatim(_str));
      }
      case 11: {
        const _p$12 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(children.len);
        const _p$13 = children.len;
        const _p$14 = children.buf;
        let _tmp$5 = 0;
        while (true) {
          const _p$15 = _tmp$5;
          if (_p$15 < _p$13) {
            const _p$16 = _p$14[_p$15];
            const _p$17 = _M0MPC15debug7Content8no__wrap(_p$16);
            _p$12.buf[_p$15] = _p$17;
            _tmp$5 = _p$15 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        return _M0FPC15debug10comma__seq("{", "}", _p$12);
      }
      case 16: {
        if (children.len === 2) {
          const _key = children.buf[0];
          const _val = children.buf[1];
          const k = _M0MPC15debug7Content8no__wrap(_key);
          const v = _M0MPC15debug7Content8no__wrap(_val);
          const _bind$2 = v.lines;
          if (_bind$2.len === 0) {
            return _M0FPC15debug14empty__content();
          } else {
            const _first = _bind$2.buf[0];
            const _x$6 = new _M0TPB9ArrayViewGsE(_bind$2.buf, 1, _bind$2.len);
            const head = `${_M0FPC15debug14print__content(_M0FPC15debug8surround("", ": ", k))}${_first}`;
            const _tmp$6 = (1 + k.size | 0) + v.size | 0;
            const _self = new _M0TPB5ArrayGsE([], 0);
            _M0MPC15array5Array4pushGRPC16string10StringViewE(_self, head);
            _M0MPC15array5Array10push__iterGsE(_self, _M0MPC15array9ArrayView4iterGsE(_x$6));
            return _M0FPC15debug10no__parens(_M0FPC15debug15content__parens(_tmp$6, _self));
          }
        } else {
          return _M0FPC15debug14empty__content();
        }
      }
      case 13: {
        const _EnumLabeledArg = self;
        const _name$3 = _EnumLabeledArg._0;
        if (children.len === 1) {
          const _val = children.buf[0];
          const _bind$2 = _val.lines;
          if (_bind$2.len === 0) {
            return _M0FPC15debug14empty__content();
          } else {
            const _first = _bind$2.buf[0];
            const _x$6 = new _M0TPB9ArrayViewGsE(_bind$2.buf, 1, _bind$2.len);
            const _tmp$6 = 1 + _val.size | 0;
            const _self = new _M0TPB5ArrayGsE([], 0);
            const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
            _M0MPB13StringBuilder13write__objectGsE(_string_builder, _name$3);
            const _p$15 = "=";
            _string_builder.val = `${_string_builder.val}${_p$15}`;
            _M0MPB13StringBuilder13write__objectGsE(_string_builder, _first);
            _M0MPC15array5Array4pushGRPC16string10StringViewE(_self, _string_builder.val);
            _M0MPC15array5Array10push__iterGsE(_self, _M0MPC15array9ArrayView4iterGsE(_x$6));
            return _M0FPC15debug10no__parens(_M0FPC15debug15content__parens(_tmp$6, _self));
          }
        } else {
          return _M0FPC15debug14empty__content();
        }
      }
      case 12: {
        const _RecordField = self;
        const _name$4 = _RecordField._0;
        if (children.len === 1) {
          const _val = children.buf[0];
          const label = _M0FPC15debug20pretty__print__label(_name$4);
          const v = _M0MPC15debug7Content8no__wrap(_val);
          const _bind$2 = v.lines;
          if (_bind$2.len === 0) {
            return _M0FPC15debug14empty__content();
          } else {
            const _first = _bind$2.buf[0];
            const _x$6 = new _M0TPB9ArrayViewGsE(_bind$2.buf, 1, _bind$2.len);
            const _tmp$6 = 1 + v.size | 0;
            const _self = new _M0TPB5ArrayGsE([], 0);
            const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
            _M0MPB13StringBuilder13write__objectGsE(_string_builder, label);
            const _p$15 = ": ";
            _string_builder.val = `${_string_builder.val}${_p$15}`;
            _M0MPB13StringBuilder13write__objectGsE(_string_builder, _first);
            _M0MPC15array5Array4pushGRPC16string10StringViewE(_self, _string_builder.val);
            _M0MPC15array5Array10push__iterGsE(_self, _M0MPC15array9ArrayView4iterGsE(_x$6));
            return _M0FPC15debug10no__parens(_M0FPC15debug15content__parens(_tmp$6, _self));
          }
        } else {
          return _M0FPC15debug14empty__content();
        }
      }
      default: {
        return _M0FPC15debug6parens(_M0FPC15debug8verbatim("..."));
      }
    }
  }
  function _M0MPC15debug4Repr12render__repr(self, threshold) {
    const label = _M0MPC15debug4Repr7shallow(self);
    const _p$3 = _M0MPC15debug4Repr8children(self);
    const _p$4 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(_p$3.len);
    const _p$5 = _p$3.len;
    const _p$6 = _p$3.buf;
    let _tmp = 0;
    while (true) {
      const _p$7 = _tmp;
      if (_p$7 < _p$5) {
        const _p$8 = _p$6[_p$7];
        const _p$9 = _M0MPC15debug4Repr12render__repr(_p$8, threshold);
        _p$4.buf[_p$7] = _p$9;
        _tmp = _p$7 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const children = _p$4;
    return _M0FPC15debug14with__resizing(threshold, _M0MPC15debug4Repr13pretty__print(label, children));
  }
  function _M0FPC15debug14render__pruned(r, max_depth) {
    const info = _M0MPC15debug4Repr11prune__info(r, undefined, max_depth);
    return _M0FPC15debug14print__content(_M0MPC15debug7Content8no__wrap(_M0MPC15debug4Repr12render__repr(info, 70)));
  }
  function _M0FPC15debug6render(r, max_depth) {
    return _M0FPC15debug14render__pruned(r, _M0MPC16option6Option10unwrap__orGiE(max_depth, 16));
  }
  function _M0FPC15debug10to__stringGRP214newtype_2dstar17sqlite__changeset12ConflictKindE(x) {
    return _M0FPC15debug6render(_M0IP214newtype_2dstar17sqlite__changeset12ConflictKindPC15debug5Debug8to__repr(x), undefined);
  }
  function _M0FPC15debug10to__stringGRP214newtype_2dstar17sqlite__changeset9ErrorCodeE(x) {
    return _M0FPC15debug6render(_M0IP214newtype_2dstar17sqlite__changeset9ErrorCodePC15debug5Debug8to__repr(x), undefined);
  }
  function _M0FPC15debug10to__stringGRP214newtype_2dstar17sqlite__changeset8LintCodeE(x) {
    return _M0FPC15debug6render(_M0IP214newtype_2dstar17sqlite__changeset8LintCodePC15debug5Debug8to__repr(x), undefined);
  }
  function _M0IPC13int3IntPC15debug5Debug8to__repr(self) {
    const _p$3 = _M0MPC13int3Int18to__string_2einner(self, 10);
    return new _M0DTPC15debug4Repr7Integer(_p$3);
  }
  function _M0FPC28encoding3hex14encode__scalar(bytes) {
    const builder = _M0MPB13StringBuilder21StringBuilder_2einner(Math.imul(2, bytes.end - bytes.start | 0) | 0);
    const _bind$2 = bytes.end - bytes.start | 0;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const byte = bytes.buf[bytes.start + _ | 0];
        const n = byte;
        const _tmp$2 = $bytes_literal$2;
        const _tmp$3 = n >> 4 & 15;
        const _p$3 = _tmp$3 >>> 0 < _tmp$2.length ? _tmp$2[_tmp$3] : $oob();
        _M0IPB13StringBuilderPB6Logger11write__char(builder, _p$3);
        const _tmp$4 = $bytes_literal$2;
        const _tmp$5 = n & 15;
        const _p$4 = _tmp$5 >>> 0 < _tmp$4.length ? _tmp$4[_tmp$5] : $oob();
        _M0IPB13StringBuilderPB6Logger11write__char(builder, _p$4);
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return builder.val;
  }
  function _M0FPC28encoding3hex6encode(bytes) {
    const data = bytes.buf;
    return _M0FPC28encoding3hex12has__to__hex(data) ? _M0FPC28encoding3hex7to__hex(data, bytes.start, bytes.end - bytes.start | 0) : _M0FPC28encoding3hex14encode__scalar(bytes);
  }
  function _M0FPC28encoding4utf821utf8__find__malformed(src, src_offset, src_length) {
    const _bind$2 = src_offset + src_length | 0;
    const _bind$3 = src.length;
    const _bind$4 = src_offset < 0 ? 0 : src_offset > _bind$3 ? _bind$3 : src_offset;
    const _bind$5 = _bind$2 < 0 ? 0 : _bind$2 > _bind$3 ? _bind$3 : _bind$2;
    const view = new _M0TPC15bytes9BytesView(src, _bind$4, _bind$5 > _bind$4 ? _bind$5 : _bind$4);
    let _tmp = view;
    while (true) {
      const bytes = _tmp;
      let malformed;
      _L: {
        let rest;
        _L$2: {
          let rest$2;
          _L$3: {
            let rest$3;
            _L$4: {
              let rest$4;
              _L$5: {
                if ((bytes.end - bytes.start | 0) === 0) {
                  return -1;
                } else {
                  if ((bytes.end - bytes.start | 0) >= 8) {
                    const _x = bytes.buf[bytes.start];
                    if (_x <= 127) {
                      const _x$2 = bytes.buf[bytes.start + 1 | 0];
                      if (_x$2 <= 127) {
                        const _x$3 = bytes.buf[bytes.start + 2 | 0];
                        if (_x$3 <= 127) {
                          const _x$4 = bytes.buf[bytes.start + 3 | 0];
                          if (_x$4 <= 127) {
                            const _x$5 = bytes.buf[bytes.start + 4 | 0];
                            if (_x$5 <= 127) {
                              const _x$6 = bytes.buf[bytes.start + 5 | 0];
                              if (_x$6 <= 127) {
                                const _x$7 = bytes.buf[bytes.start + 6 | 0];
                                if (_x$7 <= 127) {
                                  const _x$8 = bytes.buf[bytes.start + 7 | 0];
                                  if (_x$8 <= 127) {
                                    const _x$9 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 8 | 0, bytes.end);
                                    _tmp = _x$9;
                                    continue;
                                  } else {
                                    const _x$9 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 1 | 0, bytes.end);
                                    rest$4 = _x$9;
                                    break _L$5;
                                  }
                                } else {
                                  const _x$8 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 1 | 0, bytes.end);
                                  rest$4 = _x$8;
                                  break _L$5;
                                }
                              } else {
                                const _x$7 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 1 | 0, bytes.end);
                                rest$4 = _x$7;
                                break _L$5;
                              }
                            } else {
                              const _x$6 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 1 | 0, bytes.end);
                              rest$4 = _x$6;
                              break _L$5;
                            }
                          } else {
                            const _x$5 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 1 | 0, bytes.end);
                            rest$4 = _x$5;
                            break _L$5;
                          }
                        } else {
                          const _x$4 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 1 | 0, bytes.end);
                          rest$4 = _x$4;
                          break _L$5;
                        }
                      } else {
                        const _x$3 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 1 | 0, bytes.end);
                        rest$4 = _x$3;
                        break _L$5;
                      }
                    } else {
                      if (_x >= 194 && _x <= 223) {
                        const _x$2 = bytes.buf[bytes.start + 1 | 0];
                        if (_x$2 >= 128 && _x$2 <= 191) {
                          const _x$3 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 2 | 0, bytes.end);
                          rest$3 = _x$3;
                          break _L$4;
                        } else {
                          malformed = bytes;
                          break _L;
                        }
                      } else {
                        if (_x === 224) {
                          const _x$2 = bytes.buf[bytes.start + 1 | 0];
                          if (_x$2 >= 160 && _x$2 <= 191) {
                            const _x$3 = bytes.buf[bytes.start + 2 | 0];
                            if (_x$3 >= 128 && _x$3 <= 191) {
                              const _x$4 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 3 | 0, bytes.end);
                              rest$2 = _x$4;
                              break _L$3;
                            } else {
                              malformed = bytes;
                              break _L;
                            }
                          } else {
                            malformed = bytes;
                            break _L;
                          }
                        } else {
                          if (_x >= 225 && _x <= 236) {
                            const _x$2 = bytes.buf[bytes.start + 1 | 0];
                            if (_x$2 >= 128 && _x$2 <= 191) {
                              const _x$3 = bytes.buf[bytes.start + 2 | 0];
                              if (_x$3 >= 128 && _x$3 <= 191) {
                                const _x$4 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 3 | 0, bytes.end);
                                rest$2 = _x$4;
                                break _L$3;
                              } else {
                                malformed = bytes;
                                break _L;
                              }
                            } else {
                              malformed = bytes;
                              break _L;
                            }
                          } else {
                            if (_x === 237) {
                              const _x$2 = bytes.buf[bytes.start + 1 | 0];
                              if (_x$2 >= 128 && _x$2 <= 159) {
                                const _x$3 = bytes.buf[bytes.start + 2 | 0];
                                if (_x$3 >= 128 && _x$3 <= 191) {
                                  const _x$4 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 3 | 0, bytes.end);
                                  rest$2 = _x$4;
                                  break _L$3;
                                } else {
                                  malformed = bytes;
                                  break _L;
                                }
                              } else {
                                malformed = bytes;
                                break _L;
                              }
                            } else {
                              if (_x >= 238 && _x <= 239) {
                                const _x$2 = bytes.buf[bytes.start + 1 | 0];
                                if (_x$2 >= 128 && _x$2 <= 191) {
                                  const _x$3 = bytes.buf[bytes.start + 2 | 0];
                                  if (_x$3 >= 128 && _x$3 <= 191) {
                                    const _x$4 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 3 | 0, bytes.end);
                                    rest$2 = _x$4;
                                    break _L$3;
                                  } else {
                                    malformed = bytes;
                                    break _L;
                                  }
                                } else {
                                  malformed = bytes;
                                  break _L;
                                }
                              } else {
                                if (_x === 240) {
                                  const _x$2 = bytes.buf[bytes.start + 1 | 0];
                                  if (_x$2 >= 144 && _x$2 <= 191) {
                                    const _x$3 = bytes.buf[bytes.start + 2 | 0];
                                    if (_x$3 >= 128 && _x$3 <= 191) {
                                      const _x$4 = bytes.buf[bytes.start + 3 | 0];
                                      if (_x$4 >= 128 && _x$4 <= 191) {
                                        const _x$5 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 4 | 0, bytes.end);
                                        rest = _x$5;
                                        break _L$2;
                                      } else {
                                        malformed = bytes;
                                        break _L;
                                      }
                                    } else {
                                      malformed = bytes;
                                      break _L;
                                    }
                                  } else {
                                    malformed = bytes;
                                    break _L;
                                  }
                                } else {
                                  if (_x >= 241 && _x <= 243) {
                                    const _x$2 = bytes.buf[bytes.start + 1 | 0];
                                    if (_x$2 >= 128 && _x$2 <= 191) {
                                      const _x$3 = bytes.buf[bytes.start + 2 | 0];
                                      if (_x$3 >= 128 && _x$3 <= 191) {
                                        const _x$4 = bytes.buf[bytes.start + 3 | 0];
                                        if (_x$4 >= 128 && _x$4 <= 191) {
                                          const _x$5 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 4 | 0, bytes.end);
                                          rest = _x$5;
                                          break _L$2;
                                        } else {
                                          malformed = bytes;
                                          break _L;
                                        }
                                      } else {
                                        malformed = bytes;
                                        break _L;
                                      }
                                    } else {
                                      malformed = bytes;
                                      break _L;
                                    }
                                  } else {
                                    if (_x === 244) {
                                      const _x$2 = bytes.buf[bytes.start + 1 | 0];
                                      if (_x$2 >= 128 && _x$2 <= 143) {
                                        const _x$3 = bytes.buf[bytes.start + 2 | 0];
                                        if (_x$3 >= 128 && _x$3 <= 191) {
                                          const _x$4 = bytes.buf[bytes.start + 3 | 0];
                                          if (_x$4 >= 128 && _x$4 <= 191) {
                                            const _x$5 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 4 | 0, bytes.end);
                                            rest = _x$5;
                                            break _L$2;
                                          } else {
                                            malformed = bytes;
                                            break _L;
                                          }
                                        } else {
                                          malformed = bytes;
                                          break _L;
                                        }
                                      } else {
                                        malformed = bytes;
                                        break _L;
                                      }
                                    } else {
                                      malformed = bytes;
                                      break _L;
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  } else {
                    const _x = bytes.buf[bytes.start];
                    if (_x >= 0 && _x <= 127) {
                      const _x$2 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 1 | 0, bytes.end);
                      rest$4 = _x$2;
                      break _L$5;
                    } else {
                      if ((bytes.end - bytes.start | 0) >= 2) {
                        if (_x >= 194 && _x <= 223) {
                          const _x$2 = bytes.buf[bytes.start + 1 | 0];
                          if (_x$2 >= 128 && _x$2 <= 191) {
                            const _x$3 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 2 | 0, bytes.end);
                            rest$3 = _x$3;
                            break _L$4;
                          } else {
                            malformed = bytes;
                            break _L;
                          }
                        } else {
                          if ((bytes.end - bytes.start | 0) >= 3) {
                            if (_x === 224) {
                              const _x$2 = bytes.buf[bytes.start + 1 | 0];
                              if (_x$2 >= 160 && _x$2 <= 191) {
                                const _x$3 = bytes.buf[bytes.start + 2 | 0];
                                if (_x$3 >= 128 && _x$3 <= 191) {
                                  const _x$4 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 3 | 0, bytes.end);
                                  rest$2 = _x$4;
                                  break _L$3;
                                } else {
                                  malformed = bytes;
                                  break _L;
                                }
                              } else {
                                malformed = bytes;
                                break _L;
                              }
                            } else {
                              if (_x >= 225 && _x <= 236) {
                                const _x$2 = bytes.buf[bytes.start + 1 | 0];
                                if (_x$2 >= 128 && _x$2 <= 191) {
                                  const _x$3 = bytes.buf[bytes.start + 2 | 0];
                                  if (_x$3 >= 128 && _x$3 <= 191) {
                                    const _x$4 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 3 | 0, bytes.end);
                                    rest$2 = _x$4;
                                    break _L$3;
                                  } else {
                                    malformed = bytes;
                                    break _L;
                                  }
                                } else {
                                  malformed = bytes;
                                  break _L;
                                }
                              } else {
                                if (_x === 237) {
                                  const _x$2 = bytes.buf[bytes.start + 1 | 0];
                                  if (_x$2 >= 128 && _x$2 <= 159) {
                                    const _x$3 = bytes.buf[bytes.start + 2 | 0];
                                    if (_x$3 >= 128 && _x$3 <= 191) {
                                      const _x$4 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 3 | 0, bytes.end);
                                      rest$2 = _x$4;
                                      break _L$3;
                                    } else {
                                      malformed = bytes;
                                      break _L;
                                    }
                                  } else {
                                    malformed = bytes;
                                    break _L;
                                  }
                                } else {
                                  if (_x >= 238 && _x <= 239) {
                                    const _x$2 = bytes.buf[bytes.start + 1 | 0];
                                    if (_x$2 >= 128 && _x$2 <= 191) {
                                      const _x$3 = bytes.buf[bytes.start + 2 | 0];
                                      if (_x$3 >= 128 && _x$3 <= 191) {
                                        const _x$4 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 3 | 0, bytes.end);
                                        rest$2 = _x$4;
                                        break _L$3;
                                      } else {
                                        malformed = bytes;
                                        break _L;
                                      }
                                    } else {
                                      malformed = bytes;
                                      break _L;
                                    }
                                  } else {
                                    if ((bytes.end - bytes.start | 0) >= 4) {
                                      if (_x === 240) {
                                        const _x$2 = bytes.buf[bytes.start + 1 | 0];
                                        if (_x$2 >= 144 && _x$2 <= 191) {
                                          const _x$3 = bytes.buf[bytes.start + 2 | 0];
                                          if (_x$3 >= 128 && _x$3 <= 191) {
                                            const _x$4 = bytes.buf[bytes.start + 3 | 0];
                                            if (_x$4 >= 128 && _x$4 <= 191) {
                                              const _x$5 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 4 | 0, bytes.end);
                                              rest = _x$5;
                                              break _L$2;
                                            } else {
                                              malformed = bytes;
                                              break _L;
                                            }
                                          } else {
                                            malformed = bytes;
                                            break _L;
                                          }
                                        } else {
                                          malformed = bytes;
                                          break _L;
                                        }
                                      } else {
                                        if (_x >= 241 && _x <= 243) {
                                          const _x$2 = bytes.buf[bytes.start + 1 | 0];
                                          if (_x$2 >= 128 && _x$2 <= 191) {
                                            const _x$3 = bytes.buf[bytes.start + 2 | 0];
                                            if (_x$3 >= 128 && _x$3 <= 191) {
                                              const _x$4 = bytes.buf[bytes.start + 3 | 0];
                                              if (_x$4 >= 128 && _x$4 <= 191) {
                                                const _x$5 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 4 | 0, bytes.end);
                                                rest = _x$5;
                                                break _L$2;
                                              } else {
                                                malformed = bytes;
                                                break _L;
                                              }
                                            } else {
                                              malformed = bytes;
                                              break _L;
                                            }
                                          } else {
                                            malformed = bytes;
                                            break _L;
                                          }
                                        } else {
                                          if (_x === 244) {
                                            const _x$2 = bytes.buf[bytes.start + 1 | 0];
                                            if (_x$2 >= 128 && _x$2 <= 143) {
                                              const _x$3 = bytes.buf[bytes.start + 2 | 0];
                                              if (_x$3 >= 128 && _x$3 <= 191) {
                                                const _x$4 = bytes.buf[bytes.start + 3 | 0];
                                                if (_x$4 >= 128 && _x$4 <= 191) {
                                                  const _x$5 = new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 4 | 0, bytes.end);
                                                  rest = _x$5;
                                                  break _L$2;
                                                } else {
                                                  malformed = bytes;
                                                  break _L;
                                                }
                                              } else {
                                                malformed = bytes;
                                                break _L;
                                              }
                                            } else {
                                              malformed = bytes;
                                              break _L;
                                            }
                                          } else {
                                            malformed = bytes;
                                            break _L;
                                          }
                                        }
                                      }
                                    } else {
                                      malformed = bytes;
                                      break _L;
                                    }
                                  }
                                }
                              }
                            }
                          } else {
                            malformed = bytes;
                            break _L;
                          }
                        }
                      } else {
                        malformed = bytes;
                        break _L;
                      }
                    }
                  }
                }
              }
              _tmp = rest$4;
              continue;
            }
            _tmp = rest$3;
            continue;
          }
          _tmp = rest$2;
          continue;
        }
        _tmp = rest;
        continue;
      }
      return malformed.start - src_offset | 0;
    }
  }
  function _M0FPC28encoding4utf825strict__malformed__suffix(bytes) {
    const input = bytes.buf;
    const src_offset = bytes.start;
    const src_length = bytes.end - bytes.start | 0;
    const malformed_offset = _M0FPC28encoding4utf821utf8__find__malformed(input, src_offset, src_length);
    const _bind$2 = bytes.end - bytes.start | 0;
    const _bind$3 = malformed_offset < 0 ? 0 : malformed_offset > _bind$2 ? _bind$2 : malformed_offset;
    return new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + _bind$3 | 0, bytes.end);
  }
  function _M0FPC28encoding4utf815drop__utf8__bom(bytes, ignore_bom) {
    _L: {
      if (ignore_bom) {
        _L$2: {
          if ((bytes.end - bytes.start | 0) >= 3) {
            const _x = bytes.buf[bytes.start];
            if (_x === 239) {
              const _x$2 = bytes.buf[bytes.start + 1 | 0];
              if (_x$2 === 187) {
                const _x$3 = bytes.buf[bytes.start + 2 | 0];
                if (_x$3 === 191) {
                  return new _M0TPC15bytes9BytesView(bytes.buf, bytes.start + 3 | 0, bytes.end);
                } else {
                  break _L$2;
                }
              } else {
                break _L$2;
              }
            } else {
              break _L$2;
            }
          } else {
            break _L$2;
          }
        }
        break _L;
      } else {
        break _L;
      }
    }
    return bytes;
  }
  function _M0FPC28encoding4utf814decode_2einner(bytes, ignore_bom) {
    const result = _M0FPC28encoding4utf816decode__utf8__js(bytes.buf, bytes.start, bytes.end - bytes.start | 0, !ignore_bom);
    if (result.length === 1) {
      return new _M0DTPC16result6ResultGsRPC28encoding4utf89MalformedE2Ok(0 >>> 0 < result.length ? result[0] : $oob());
    } else {
      const bytes$2 = _M0FPC28encoding4utf815drop__utf8__bom(bytes, ignore_bom);
      return new _M0DTPC16result6ResultGsRPC28encoding4utf89MalformedE3Err(new _M0DTPC15error5Error60moonbitlang_2fcore_2fencoding_2futf8_2eMalformed_2eMalformed(_M0FPC28encoding4utf825strict__malformed__suffix(bytes$2)));
    }
  }
  function _M0IP214newtype_2dstar17sqlite__changeset9ErrorCodePC15debug5Debug8to__repr(_x_1145) {
    switch (_x_1145.$tag) {
      case 0: {
        const _InvalidLimits = _x_1145;
        const _$42$arg_1146 = _InvalidLimits._0;
        return _M0MPC15debug4Repr4ctor("InvalidLimits", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([{ _0: undefined, _1: _M0IP214newtype_2dstar17sqlite__changeset6BudgetPC15debug5Debug8to__repr(_$42$arg_1146) }], 1));
      }
      case 1: {
        const _LimitExceeded = _x_1145;
        const _$42$arg_1147 = _LimitExceeded._0;
        const _$42$arg_1148 = _LimitExceeded._1;
        const _$42$arg_1149 = _LimitExceeded._2;
        return _M0MPC15debug4Repr4ctor("LimitExceeded", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([{ _0: undefined, _1: _M0IP214newtype_2dstar17sqlite__changeset6BudgetPC15debug5Debug8to__repr(_$42$arg_1147) }, { _0: undefined, _1: _M0IPC13int3IntPC15debug5Debug8to__repr(_$42$arg_1148) }, { _0: undefined, _1: _M0IPC13int3IntPC15debug5Debug8to__repr(_$42$arg_1149) }], 3));
      }
      case 2: {
        return _M0MPC15debug4Repr4ctor("UnexpectedEof", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 3: {
        return _M0MPC15debug4Repr4ctor("NonCanonicalVarint", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 4: {
        return _M0MPC15debug4Repr4ctor("VarintOverflow", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 5: {
        return _M0MPC15debug4Repr4ctor("InvalidHeader", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 6: {
        return _M0MPC15debug4Repr4ctor("FormatMismatch", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 7: {
        return _M0MPC15debug4Repr4ctor("InvalidColumns", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 8: {
        return _M0MPC15debug4Repr4ctor("InvalidName", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 9: {
        return _M0MPC15debug4Repr4ctor("InvalidText", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 10: {
        return _M0MPC15debug4Repr4ctor("InvalidPrimaryKey", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 11: {
        return _M0MPC15debug4Repr4ctor("EmptyGroup", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 12: {
        return _M0MPC15debug4Repr4ctor("InvalidOperation", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 13: {
        return _M0MPC15debug4Repr4ctor("InvalidIndirect", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 14: {
        return _M0MPC15debug4Repr4ctor("InvalidTag", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 15: {
        return _M0MPC15debug4Repr4ctor("WrongWidth", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 16: {
        return _M0MPC15debug4Repr4ctor("InvalidKey", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 17: {
        return _M0MPC15debug4Repr4ctor("InvalidField", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 18: {
        return _M0MPC15debug4Repr4ctor("InvalidUpdate", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 19: {
        return _M0MPC15debug4Repr4ctor("ExpectedChangeset", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 20: {
        return _M0MPC15debug4Repr4ctor("StreamClosed", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 21: {
        return _M0MPC15debug4Repr4ctor("SchemaMismatch", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 22: {
        return _M0MPC15debug4Repr4ctor("SequenceConflict", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      default: {
        return _M0MPC15debug4Repr4ctor("MergeConflict", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
    }
  }
  function _M0IP214newtype_2dstar17sqlite__changeset5PhasePB2Eq5equal(_x_1117, _x_1118) {
    switch (_x_1117) {
      case 0: {
        if (_x_1118 === 0) {
          return true;
        } else {
          return false;
        }
      }
      case 1: {
        if (_x_1118 === 1) {
          return true;
        } else {
          return false;
        }
      }
      case 2: {
        if (_x_1118 === 2) {
          return true;
        } else {
          return false;
        }
      }
      case 3: {
        if (_x_1118 === 3) {
          return true;
        } else {
          return false;
        }
      }
      case 4: {
        if (_x_1118 === 4) {
          return true;
        } else {
          return false;
        }
      }
      case 5: {
        if (_x_1118 === 5) {
          return true;
        } else {
          return false;
        }
      }
      case 6: {
        if (_x_1118 === 6) {
          return true;
        } else {
          return false;
        }
      }
      default: {
        if (_x_1118 === 7) {
          return true;
        } else {
          return false;
        }
      }
    }
  }
  function _M0IP214newtype_2dstar17sqlite__changeset6FormatPB2Eq5equal(_x_1081, _x_1082) {
    if (_x_1081 === 0) {
      if (_x_1082 === 0) {
        return true;
      } else {
        return false;
      }
    } else {
      if (_x_1082 === 1) {
        return true;
      } else {
        return false;
      }
    }
  }
  function _M0IP214newtype_2dstar17sqlite__changeset12ConflictKindPB2Eq5equal(_x_1069, _x_1070) {
    switch (_x_1069) {
      case 0: {
        if (_x_1070 === 0) {
          return true;
        } else {
          return false;
        }
      }
      case 1: {
        if (_x_1070 === 1) {
          return true;
        } else {
          return false;
        }
      }
      case 2: {
        if (_x_1070 === 2) {
          return true;
        } else {
          return false;
        }
      }
      case 3: {
        if (_x_1070 === 3) {
          return true;
        } else {
          return false;
        }
      }
      case 4: {
        if (_x_1070 === 4) {
          return true;
        } else {
          return false;
        }
      }
      case 5: {
        if (_x_1070 === 5) {
          return true;
        } else {
          return false;
        }
      }
      case 6: {
        if (_x_1070 === 6) {
          return true;
        } else {
          return false;
        }
      }
      case 7: {
        if (_x_1070 === 7) {
          return true;
        } else {
          return false;
        }
      }
      case 8: {
        if (_x_1070 === 8) {
          return true;
        } else {
          return false;
        }
      }
      case 9: {
        if (_x_1070 === 9) {
          return true;
        } else {
          return false;
        }
      }
      case 10: {
        if (_x_1070 === 10) {
          return true;
        } else {
          return false;
        }
      }
      case 11: {
        if (_x_1070 === 11) {
          return true;
        } else {
          return false;
        }
      }
      case 12: {
        if (_x_1070 === 12) {
          return true;
        } else {
          return false;
        }
      }
      default: {
        if (_x_1070 === 13) {
          return true;
        } else {
          return false;
        }
      }
    }
  }
  function _M0IP214newtype_2dstar17sqlite__changeset12ConflictKindPC15debug5Debug8to__repr(_x_1067) {
    switch (_x_1067) {
      case 0: {
        return _M0MPC15debug4Repr4ctor("InsertInsert", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 1: {
        return _M0MPC15debug4Repr4ctor("UpdateDelete", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 2: {
        return _M0MPC15debug4Repr4ctor("DeleteUpdate", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 3: {
        return _M0MPC15debug4Repr4ctor("UpdateUpdateColumn", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 4: {
        return _M0MPC15debug4Repr4ctor("SchemaMismatch", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 5: {
        return _M0MPC15debug4Repr4ctor("BaselineMismatch", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 6: {
        return _M0MPC15debug4Repr4ctor("InsertUpdate", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 7: {
        return _M0MPC15debug4Repr4ctor("UpdateInsert", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 8: {
        return _M0MPC15debug4Repr4ctor("InsertDelete", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 9: {
        return _M0MPC15debug4Repr4ctor("DeleteInsert", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 10: {
        return _M0MPC15debug4Repr4ctor("DisjointUpdateAutoMerged", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 11: {
        return _M0MPC15debug4Repr4ctor("ConvergentDelete", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 12: {
        return _M0MPC15debug4Repr4ctor("IdenticalInsert", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      default: {
        return _M0MPC15debug4Repr4ctor("ConvergentUpdateColumn", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
    }
  }
  function _M0IP214newtype_2dstar17sqlite__changeset6BudgetPC15debug5Debug8to__repr(_x_1019) {
    switch (_x_1019) {
      case 0: {
        return _M0MPC15debug4Repr4ctor("TotalBytes", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 1: {
        return _M0MPC15debug4Repr4ctor("Columns", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 2: {
        return _M0MPC15debug4Repr4ctor("Cells", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      default: {
        return _M0MPC15debug4Repr4ctor("Tables", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
    }
  }
  function _M0IP214newtype_2dstar17sqlite__changeset10DecodeModePB2Eq5equal(_x_1009, _x_1010) {
    if (_x_1009 === 0) {
      if (_x_1010 === 0) {
        return true;
      } else {
        return false;
      }
    } else {
      if (_x_1010 === 1) {
        return true;
      } else {
        return false;
      }
    }
  }
  function _M0IP214newtype_2dstar17sqlite__changeset4CellPB2Eq5equal(_x_985, _x_986) {
    switch (_x_985.$tag) {
      case 0: {
        if (_x_986.$tag === 0) {
          return true;
        } else {
          return false;
        }
      }
      case 1: {
        if (_x_986.$tag === 1) {
          return true;
        } else {
          return false;
        }
      }
      case 2: {
        const _Integer = _x_985;
        const _$42$x0_987 = _Integer._0;
        if (_x_986.$tag === 2) {
          const _Integer$2 = _x_986;
          const _$42$y0_988 = _Integer$2._0;
          return BigInt.asUintN(64, _$42$x0_987) === BigInt.asUintN(64, _$42$y0_988);
        } else {
          return false;
        }
      }
      case 3: {
        const _RealBits = _x_985;
        const _$42$x0_989 = _RealBits._0;
        if (_x_986.$tag === 3) {
          const _RealBits$2 = _x_986;
          const _$42$y0_990 = _RealBits$2._0;
          return BigInt.asUintN(64, _$42$x0_989) === BigInt.asUintN(64, _$42$y0_990);
        } else {
          return false;
        }
      }
      case 4: {
        const _Text = _x_985;
        const _$42$x0_991 = _Text._0;
        if (_x_986.$tag === 4) {
          const _Text$2 = _x_986;
          const _$42$y0_992 = _Text$2._0;
          return _M0IPC15bytes9BytesViewPB2Eq5equal(_$42$x0_991, _$42$y0_992);
        } else {
          return false;
        }
      }
      default: {
        const _Blob = _x_985;
        const _$42$x0_993 = _Blob._0;
        if (_x_986.$tag === 5) {
          const _Blob$2 = _x_986;
          const _$42$y0_994 = _Blob$2._0;
          return _M0IPC15bytes9BytesViewPB2Eq5equal(_$42$x0_993, _$42$y0_994);
        } else {
          return false;
        }
      }
    }
  }
  function _M0IP214newtype_2dstar17sqlite__changeset14ConflictPolicyPB2Eq5equal(_x_971, _x_972) {
    switch (_x_971) {
      case 0: {
        if (_x_972 === 0) {
          return true;
        } else {
          return false;
        }
      }
      case 1: {
        if (_x_972 === 1) {
          return true;
        } else {
          return false;
        }
      }
      default: {
        if (_x_972 === 2) {
          return true;
        } else {
          return false;
        }
      }
    }
  }
  function _M0IP214newtype_2dstar17sqlite__changeset8LintCodePC15debug5Debug8to__repr(_x_957) {
    switch (_x_957.$tag) {
      case 0: {
        return _M0MPC15debug4Repr4ctor("NonMinimalLength", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 1: {
        return _M0MPC15debug4Repr4ctor("EmptyTableName", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 2: {
        return _M0MPC15debug4Repr4ctor("NonUtf8Name", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 3: {
        return _M0MPC15debug4Repr4ctor("IrregularPrimaryKey", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 4: {
        return _M0MPC15debug4Repr4ctor("EmptyTableGroup", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 5: {
        return _M0MPC15debug4Repr4ctor("ExplicitNewKey", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 6: {
        return _M0MPC15debug4Repr4ctor("KeyOnlyPatchUpdate", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      case 7: {
        return _M0MPC15debug4Repr4ctor("DuplicateTableGroup", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([], 0));
      }
      default: {
        const _MalformedModel = _x_957;
        const _$42$arg_958 = _MalformedModel._0;
        return _M0MPC15debug4Repr4ctor("MalformedModel", new _M0TPB5ArrayGUOsRPC15debug4ReprEE([{ _0: undefined, _1: _M0IP214newtype_2dstar17sqlite__changeset9ErrorCodePC15debug5Debug8to__repr(_$42$arg_958) }], 1));
      }
    }
  }
  function _M0FP214newtype_2dstar17sqlite__changeset14field__problem(key, complete, after, old_present, missing, sql_null) {
    if (key) {
      if (sql_null || missing && !after) {
        return _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10InvalidKey__;
      }
    } else {
      if (complete && missing) {
        return _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode12InvalidField__;
      } else {
        if (after && old_present === missing) {
          return _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidUpdate__;
        }
      }
    }
    return undefined;
  }
  function _M0FP214newtype_2dstar17sqlite__changeset12varint__size(n) {
    return n < 128 ? 1 : n < 16384 ? 2 : n < 2097152 ? 3 : n < 268435456 ? 4 : 5;
  }
  function _M0FP214newtype_2dstar17sqlite__changeset10cell__size(cell) {
    let bytes;
    _L: {
      switch (cell.$tag) {
        case 0: {
          return 1n;
        }
        case 1: {
          return 1n;
        }
        case 2: {
          return 9n;
        }
        case 3: {
          return 9n;
        }
        case 4: {
          const _Text = cell;
          const _bytes = _Text._0;
          bytes = _bytes;
          break _L;
        }
        default: {
          const _Blob = cell;
          const _bytes$2 = _Blob._0;
          bytes = _bytes$2;
          break _L;
        }
      }
    }
    return BigInt.asUintN(64, BigInt.asUintN(64, BigInt(1 + _M0FP214newtype_2dstar17sqlite__changeset12varint__size(bytes.end - bytes.start | 0) | 0)) + BigInt.asUintN(64, BigInt(bytes.end - bytes.start | 0)));
  }
  function _M0FP214newtype_2dstar17sqlite__changeset12header__size(table) {
    return BigInt.asUintN(64, BigInt.asUintN(64, BigInt((2 + _M0FP214newtype_2dstar17sqlite__changeset12varint__size(table.pk.length) | 0) + table.pk.length | 0)) + BigInt.asUintN(64, BigInt(table.raw_name.length)));
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Limits8validate(self) {
    if (self.max_bytes < 0) {
      const _p$3 = undefined;
      const _p$4 = undefined;
      const _p$5 = undefined;
      const _p$6 = undefined;
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_M0MP214newtype_2dstar17sqlite__changeset6Limits8validateN6constrS3548, _p$3, _p$4, _p$5, _p$6, undefined));
    }
    if (self.max_columns < 0 || self.max_columns > 32767) {
      const _p$3 = undefined;
      const _p$4 = undefined;
      const _p$5 = undefined;
      const _p$6 = undefined;
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_M0MP214newtype_2dstar17sqlite__changeset6Limits8validateN6constrS3549, _p$3, _p$4, _p$5, _p$6, undefined));
    }
    if (self.max_cells < 0) {
      const _p$3 = undefined;
      const _p$4 = undefined;
      const _p$5 = undefined;
      const _p$6 = undefined;
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_M0MP214newtype_2dstar17sqlite__changeset6Limits8validateN6constrS3550, _p$3, _p$4, _p$5, _p$6, undefined));
    }
    if (self.max_tables < 0) {
      const _p$3 = undefined;
      const _p$4 = undefined;
      const _p$5 = undefined;
      const _p$6 = undefined;
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_M0MP214newtype_2dstar17sqlite__changeset6Limits8validateN6constrS3551, _p$3, _p$4, _p$5, _p$6, undefined));
    } else {
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(undefined);
    }
  }
  function _M0FP214newtype_2dstar17sqlite__changeset15is__key__column(pk, col) {
    return col >= 0 && (col < pk.length && (col >>> 0 < pk.length ? pk[col] : $oob()) !== 0);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset5Table6is__pk(self, col) {
    return _M0FP214newtype_2dstar17sqlite__changeset15is__key__column(self.pk, col);
  }
  function _M0FP214newtype_2dstar17sqlite__changeset14physical__keys(pk) {
    const cols = new _M0TPB5ArrayGiE([], 0);
    const _bind$2 = pk.length;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < _bind$2) {
        const ordinal = pk[i];
        if (ordinal !== 0) {
          _M0MPC15array5Array4pushGiE(cols, i);
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return cols;
  }
  function _M0MP214newtype_2dstar17sqlite__changeset5Table11pk__columns(self) {
    return _M0FP214newtype_2dstar17sqlite__changeset14physical__keys(self.pk);
  }
  function _M0FP214newtype_2dstar17sqlite__changeset15validate__batch(batch, limits) {
    const _bind$2 = _M0MP214newtype_2dstar17sqlite__changeset6Limits8validate(limits);
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _ok._0;
    } else {
      return _bind$2;
    }
    let total = 0n;
    let cells = 0;
    const _bind$3 = batch.tables;
    const _bind$4 = _bind$3.len;
    const _bind$5 = _bind$3.buf;
    let _tmp = 0;
    while (true) {
      const ti = _tmp;
      if (ti < _bind$4) {
        const table = _bind$5[ti];
        if (ti >= limits.max_tables) {
          const _p$3 = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13LimitExceeded(3, limits.max_tables, ti + 1 | 0);
          const _p$4 = undefined;
          const _p$5 = ti;
          const _p$6 = undefined;
          const _p$7 = undefined;
          return new _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$3, _p$4, _p$5, _p$6, _p$7, undefined));
        }
        const width = table.pk.length;
        if (width === 0 || width > 32767) {
          const _p$3 = _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14InvalidColumns__;
          const _p$4 = undefined;
          const _p$5 = ti;
          const _p$6 = undefined;
          const _p$7 = undefined;
          return new _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$3, _p$4, _p$5, _p$6, _p$7, undefined));
        }
        if (width > limits.max_columns) {
          const _p$3 = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13LimitExceeded(1, limits.max_columns, width);
          const _p$4 = undefined;
          const _p$5 = ti;
          const _p$6 = undefined;
          const _p$7 = undefined;
          return new _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$3, _p$4, _p$5, _p$6, _p$7, undefined));
        }
        const keys = _M0MP214newtype_2dstar17sqlite__changeset5Table11pk__columns(table);
        if (keys.len === 0 || keys.len > 255) {
          const _p$3 = _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode17InvalidPrimaryKey__;
          const _p$4 = undefined;
          const _p$5 = ti;
          const _p$6 = undefined;
          const _p$7 = undefined;
          return new _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$3, _p$4, _p$5, _p$6, _p$7, undefined));
        }
        total = BigInt.asUintN(64, total + _M0FP214newtype_2dstar17sqlite__changeset12header__size(table));
        if (BigInt.asIntN(64, total) > BigInt.asIntN(64, BigInt.asUintN(64, BigInt(limits.max_bytes)))) {
          const _tmp$2 = limits.max_bytes;
          const _p$3 = total;
          const _p$4 = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13LimitExceeded(0, _tmp$2, BigInt.asIntN(64, _p$3) > BigInt.asIntN(64, 2147483647n) ? 2147483647 : Number(BigInt.asIntN(32, _p$3)) | 0);
          const _p$5 = undefined;
          const _p$6 = ti;
          const _p$7 = undefined;
          const _p$8 = undefined;
          return new _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$4, _p$5, _p$6, _p$7, _p$8, undefined));
        }
        const _bind$6 = _M0MPC15bytes5Bytes4find(table.raw_name, _M0FP214newtype_2dstar17sqlite__changeset15validate__batchN6recordS3565);
        if (_bind$6 === undefined) {
        } else {
          const _p$3 = _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode11InvalidName__;
          const _p$4 = undefined;
          const _p$5 = ti;
          const _p$6 = undefined;
          const _p$7 = undefined;
          return new _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$3, _p$4, _p$5, _p$6, _p$7, undefined));
        }
        const _bind$7 = table.changes;
        const _bind$8 = _bind$7.len;
        const _bind$9 = _bind$7.buf;
        let _tmp$2 = 0;
        while (true) {
          const ri = _tmp$2;
          if (ri < _bind$8) {
            const change = _bind$9[ri];
            let first;
            let second;
            _L: {
              _L$2: {
                let row;
                _L$3: {
                  const _bind$10 = batch.format;
                  const _bind$11 = change.op;
                  if (_bind$11.$tag === 0) {
                    const _Insert = _bind$11;
                    const _row = _Insert._0;
                    row = _row;
                    break _L$3;
                  } else {
                    if (_bind$10 === 0) {
                      switch (_bind$11.$tag) {
                        case 1: {
                          const _Delete = _bind$11;
                          const _row = _Delete._0;
                          row = _row;
                          break _L$3;
                        }
                        case 2: {
                          const _Update = _bind$11;
                          const _old = _Update._0;
                          const _new = _Update._1;
                          first = _old;
                          second = _new;
                          break _L;
                        }
                        default: {
                          break _L$2;
                        }
                      }
                    } else {
                      switch (_bind$11.$tag) {
                        case 4: {
                          const _PatchUpdate = _bind$11;
                          const _row = _PatchUpdate._0;
                          row = _row;
                          break _L$3;
                        }
                        case 3: {
                          const _PatchDelete = _bind$11;
                          const _row$2 = _PatchDelete._0;
                          row = _row$2;
                          break _L$3;
                        }
                        default: {
                          break _L$2;
                        }
                      }
                    }
                  }
                }
                first = row;
                second = undefined;
                break _L;
              }
              const _p$3 = _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode16InvalidOperation__;
              const _p$4 = undefined;
              const _p$5 = ti;
              const _p$6 = ri;
              const _p$7 = undefined;
              return new _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$3, _p$4, _p$5, _p$6, _p$7, undefined));
            }
            const _bind$10 = change.op;
            let compact;
            if (_bind$10.$tag === 3) {
              compact = true;
            } else {
              compact = false;
            }
            const _bind$11 = change.op;
            let complete;
            if (_bind$11.$tag === 0) {
              complete = true;
            } else {
              const _bind$12 = change.op;
              if (_bind$12.$tag === 1) {
                complete = true;
              } else {
                complete = false;
              }
            }
            const n = compact ? keys.len : width;
            _L$2: {
              _L$3: {
                if (first.len !== n) {
                  break _L$3;
                } else {
                  if (second === undefined) {
                  } else {
                    const _Some = second;
                    const _row = _Some;
                    if (_row.len !== width) {
                      break _L$3;
                    }
                  }
                }
                break _L$2;
              }
              const _p$3 = _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10WrongWidth__;
              const _p$4 = undefined;
              const _p$5 = ti;
              const _p$6 = ri;
              const _p$7 = undefined;
              return new _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$3, _p$4, _p$5, _p$6, _p$7, undefined));
            }
            const slots = second === undefined ? n : Math.imul(2, width) | 0;
            if (slots > (limits.max_cells - cells | 0)) {
              const _tmp$3 = limits.max_cells;
              const _p$3 = BigInt.asUintN(64, BigInt.asUintN(64, BigInt(cells)) + BigInt.asUintN(64, BigInt(slots)));
              const _p$4 = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13LimitExceeded(2, _tmp$3, BigInt.asIntN(64, _p$3) > BigInt.asIntN(64, 2147483647n) ? 2147483647 : Number(BigInt.asIntN(32, _p$3)) | 0);
              const _p$5 = undefined;
              const _p$6 = ti;
              const _p$7 = ri;
              const _p$8 = undefined;
              return new _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$4, _p$5, _p$6, _p$7, _p$8, undefined));
            }
            cells = cells + slots | 0;
            total = BigInt.asUintN(64, total + 2n);
            let changed = false;
            let _tmp$3 = 0;
            while (true) {
              const s = _tmp$3;
              if (s < slots) {
                const after = s >= n;
                let col;
                if (compact) {
                  if (s < 0 || s >= keys.len) {
                    $panic();
                  }
                  col = keys.buf[s];
                } else {
                  col = after ? s - n | 0 : s;
                }
                let cell;
                _L$3: {
                  _L$4: {
                    if (after) {
                      if (second === undefined) {
                        break _L$4;
                      } else {
                        const _Some = second;
                        const _new = _Some;
                        if (col < 0 || col >= _new.len) {
                          $panic();
                        }
                        cell = _new.buf[col];
                      }
                    } else {
                      break _L$4;
                    }
                    break _L$3;
                  }
                  if (s < 0 || s >= first.len) {
                    $panic();
                  }
                  cell = first.buf[s];
                }
                let missing;
                if (cell.$tag === 0) {
                  missing = true;
                } else {
                  missing = false;
                }
                const _tmp$4 = _M0MP214newtype_2dstar17sqlite__changeset5Table6is__pk(table, col);
                let _tmp$5;
                if (after) {
                  if (col < 0 || col >= first.len) {
                    $panic();
                  }
                  const _bind$12 = first.buf[col];
                  let _tmp$6;
                  if (_bind$12.$tag === 0) {
                    _tmp$6 = true;
                  } else {
                    _tmp$6 = false;
                  }
                  _tmp$5 = !_tmp$6;
                } else {
                  _tmp$5 = false;
                }
                const _tmp$6 = _tmp$5;
                let _tmp$7;
                if (cell.$tag === 1) {
                  _tmp$7 = true;
                } else {
                  _tmp$7 = false;
                }
                const _bind$12 = _M0FP214newtype_2dstar17sqlite__changeset14field__problem(_tmp$4, complete, after, _tmp$6, missing, _tmp$7);
                if (_bind$12 === undefined) {
                } else {
                  const _Some = _bind$12;
                  const _code = _Some;
                  const _p$3 = undefined;
                  const _p$4 = ti;
                  const _p$5 = ri;
                  const _p$6 = col;
                  return new _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_code, _p$3, _p$4, _p$5, _p$6, undefined));
                }
                if (after && !missing) {
                  changed = true;
                }
                total = BigInt.asUintN(64, total + _M0FP214newtype_2dstar17sqlite__changeset10cell__size(cell));
                _tmp$3 = s + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            if (second === undefined) {
            } else {
              if (!changed) {
                const _p$3 = _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidUpdate__;
                const _p$4 = undefined;
                const _p$5 = ti;
                const _p$6 = ri;
                const _p$7 = undefined;
                return new _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$3, _p$4, _p$5, _p$6, _p$7, undefined));
              }
            }
            if (BigInt.asIntN(64, total) > BigInt.asIntN(64, BigInt.asUintN(64, BigInt(limits.max_bytes)))) {
              const _tmp$4 = limits.max_bytes;
              const _p$3 = total;
              const _p$4 = new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13LimitExceeded(0, _tmp$4, BigInt.asIntN(64, _p$3) > BigInt.asIntN(64, 2147483647n) ? 2147483647 : Number(BigInt.asIntN(32, _p$3)) | 0);
              const _p$5 = undefined;
              const _p$6 = ti;
              const _p$7 = ri;
              const _p$8 = undefined;
              return new _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$4, _p$5, _p$6, _p$7, _p$8, undefined));
            }
            _tmp$2 = ri + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        _tmp = ti + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPC16result6ResultGUiiERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok({ _0: Number(BigInt.asIntN(32, total)) | 0, _1: cells });
  }
  function _M0FP214newtype_2dstar17sqlite__changeset18compare__int__real(x, y) {
    if (y !== y || y >= 9.2233720368547758e+018) {
      return -1;
    }
    if (y < -9.2233720368547758e+018) {
      return 1;
    }
    const truncated = $i64_trunc_f64(y);
    if (BigInt.asUintN(64, x) !== BigInt.asUintN(64, truncated)) {
      return $compare_int64(x, truncated);
    }
    const whole = $f64_convert_i64(BigInt.asIntN(64, truncated));
    return whole === y ? 0 : $compare_float(whole, y);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset4Cell13storage__rank(self) {
    switch (self.$tag) {
      case 0: {
        return 0;
      }
      case 1: {
        return 1;
      }
      case 2: {
        return 2;
      }
      case 3: {
        return 2;
      }
      case 4: {
        return 3;
      }
      default: {
        return 4;
      }
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset4Cell16compare__storage(self, other) {
    _L: {
      let x;
      let y;
      _L$2: {
        switch (self.$tag) {
          case 2: {
            const _Integer = self;
            const _x = _Integer._0;
            switch (other.$tag) {
              case 2: {
                const _Integer$2 = other;
                const _y = _Integer$2._0;
                return $compare_int64(_x, _y);
              }
              case 3: {
                const _RealBits = other;
                const _y$2 = _RealBits._0;
                return _M0FP214newtype_2dstar17sqlite__changeset18compare__int__real(_x, $i64_reinterpret_f64(_y$2));
              }
              default: {
                break _L;
              }
            }
          }
          case 3: {
            const _RealBits$2 = self;
            const _x$2 = _RealBits$2._0;
            switch (other.$tag) {
              case 2: {
                const _Integer$3 = other;
                const _y$3 = _Integer$3._0;
                return -_M0FP214newtype_2dstar17sqlite__changeset18compare__int__real(_y$3, $i64_reinterpret_f64(_x$2)) | 0;
              }
              case 3: {
                const _RealBits$3 = other;
                const _y$4 = _RealBits$3._0;
                const left = $i64_reinterpret_f64(_x$2);
                const right = $i64_reinterpret_f64(_y$4);
                return left !== left ? (right !== right ? $compare_uint64(_x$2, _y$4) : 1) : right !== right ? -1 : left === right ? 0 : $compare_float(left, right);
              }
              default: {
                break _L;
              }
            }
          }
          case 4: {
            const _Text = self;
            const _x$3 = _Text._0;
            if (other.$tag === 4) {
              const _Text$2 = other;
              const _y$5 = _Text$2._0;
              x = _x$3;
              y = _y$5;
              break _L$2;
            } else {
              break _L;
            }
          }
          case 5: {
            const _Blob = self;
            const _x$4 = _Blob._0;
            if (other.$tag === 5) {
              const _Blob$2 = other;
              const _y$5 = _Blob$2._0;
              x = _x$4;
              y = _y$5;
              break _L$2;
            } else {
              break _L;
            }
          }
          default: {
            break _L;
          }
        }
      }
      return _M0MPC15bytes9BytesView16lexical__compare(x, y);
    }
    return $compare_int(_M0MP214newtype_2dstar17sqlite__changeset4Cell13storage__rank(self), _M0MP214newtype_2dstar17sqlite__changeset4Cell13storage__rank(other));
  }
  function _M0MP214newtype_2dstar17sqlite__changeset5Batch3new(format, tables) {
    return new _M0TP214newtype_2dstar17sqlite__changeset5Batch(format, tables, new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset11LintWarningE([], 0));
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Limits11new_2einner(max_bytes, max_columns, max_cells, max_tables) {
    return new _M0TP214newtype_2dstar17sqlite__changeset6Limits(max_bytes, max_columns, max_cells, max_tables);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Limits9unlimited() {
    return _M0MP214newtype_2dstar17sqlite__changeset6Limits11new_2einner(2147483647, 32767, 2147483647, 2147483647);
  }
  function _M0FP214newtype_2dstar17sqlite__changeset12patch__field(table, old, new$$, col) {
    _L: {
      if (_M0MP214newtype_2dstar17sqlite__changeset5Table6is__pk(table, col)) {
        if (col < 0 || col >= new$$.len) {
          $panic();
        }
        const _bind$2 = new$$.buf[col];
        if (_bind$2.$tag === 0) {
          if (col < 0 || col >= old.len) {
            $panic();
          }
          return old.buf[col];
        } else {
          break _L;
        }
      } else {
        break _L;
      }
    }
    if (col < 0 || col >= new$$.len) {
      $panic();
    }
    return new$$.buf[col];
  }
  function _M0MP214newtype_2dstar17sqlite__changeset5Batch12to__patchset(self) {
    if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset6FormatE(self.format, 0)) {
      const _p$3 = _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode17ExpectedChangeset__;
      const _p$4 = undefined;
      const _p$5 = undefined;
      const _p$6 = undefined;
      const _p$7 = undefined;
      return new _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$3, _p$4, _p$5, _p$6, _p$7, undefined));
    }
    const _bind$2 = _M0FP214newtype_2dstar17sqlite__changeset15validate__batch(self, _M0MP214newtype_2dstar17sqlite__changeset6Limits9unlimited());
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _ok._0;
    } else {
      return _bind$2;
    }
    const _p$3 = self.tables;
    let _bind$3;
    let _p$4;
    _L: {
      _L$2: {
        const _p$5 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(_p$3.len);
        const _p$6 = _p$3.len;
        const _p$7 = _p$3.buf;
        let _tmp = 0;
        while (true) {
          const _p$8 = _tmp;
          if (_p$8 < _p$6) {
            const _p$9 = _p$7[_p$8];
            let _bind$4;
            let _p$10;
            _L$3: {
              _L$4: {
                const _p$11 = _M0MP214newtype_2dstar17sqlite__changeset5Table11pk__columns(_p$9);
                const _p$12 = _p$9.changes;
                let _bind$5;
                let _p$13;
                _L$5: {
                  _L$6: {
                    const _p$14 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(_p$12.len);
                    const _p$15 = _p$12.len;
                    const _p$16 = _p$12.buf;
                    let _tmp$2 = 0;
                    while (true) {
                      const _p$17 = _tmp$2;
                      if (_p$17 < _p$15) {
                        const _p$18 = _p$16[_p$17];
                        let _bind$6;
                        let _p$19;
                        _L$7: {
                          _L$8: {
                            let _p$20;
                            _L$9: {
                              _L$10: {
                                const _p$21 = _p$18.op;
                                switch (_p$21.$tag) {
                                  case 0: {
                                    const _p$22 = _p$21;
                                    const _p$23 = _p$22._0;
                                    _p$20 = new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Insert(_M0MPC15array5Array4copyGRP214newtype_2dstar17sqlite__changeset4CellE(_p$23));
                                    break;
                                  }
                                  case 1: {
                                    const _p$24 = _p$21;
                                    const _p$25 = _p$24._0;
                                    const _p$26 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(_p$11.len);
                                    const _p$27 = _p$11.len;
                                    const _p$28 = _p$11.buf;
                                    let _tmp$3 = 0;
                                    while (true) {
                                      const _p$29 = _tmp$3;
                                      if (_p$29 < _p$27) {
                                        const _p$30 = _p$28[_p$29];
                                        if (_p$30 < 0 || _p$30 >= _p$25.len) {
                                          $panic();
                                        }
                                        const _p$31 = _p$25.buf[_p$30];
                                        _p$26.buf[_p$29] = _p$31;
                                        _tmp$3 = _p$29 + 1 | 0;
                                        continue;
                                      } else {
                                        break;
                                      }
                                    }
                                    _p$20 = new _M0DTP214newtype_2dstar17sqlite__changeset2Op11PatchDelete(_p$26);
                                    break;
                                  }
                                  case 2: {
                                    const _p$29 = _p$21;
                                    const _p$30 = _p$29._0;
                                    const _p$31 = _p$29._1;
                                    const _p$32 = _p$9.pk.length;
                                    let _tmp$4;
                                    if (_p$32 <= 0) {
                                      _tmp$4 = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset4CellE([], 0);
                                    } else {
                                      const _p$33 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(_p$32);
                                      let _tmp$5 = 0;
                                      while (true) {
                                        const _p$34 = _tmp$5;
                                        if (_p$34 < _p$32) {
                                          const _p$35 = _M0FP214newtype_2dstar17sqlite__changeset12patch__field(_p$9, _p$30, _p$31, _p$34);
                                          _p$33.buf[_p$34] = _p$35;
                                          _tmp$5 = _p$34 + 1 | 0;
                                          continue;
                                        } else {
                                          break;
                                        }
                                      }
                                      _tmp$4 = _p$33;
                                    }
                                    _p$20 = new _M0DTP214newtype_2dstar17sqlite__changeset2Op11PatchUpdate(_tmp$4);
                                    break;
                                  }
                                  case 3: {
                                    break _L$10;
                                  }
                                  default: {
                                    break _L$10;
                                  }
                                }
                                break _L$9;
                              }
                              const _p$21 = _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode16InvalidOperation__;
                              const _p$22 = undefined;
                              const _p$23 = undefined;
                              const _p$24 = undefined;
                              const _p$25 = undefined;
                              _p$19 = new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$21, _p$22, _p$23, _p$24, _p$25, undefined);
                              break _L$8;
                            }
                            _bind$6 = new _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset6ChangeRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(new _M0TP214newtype_2dstar17sqlite__changeset6Change(_p$18.indirect, _p$20));
                            break _L$7;
                          }
                          _bind$6 = new _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset6ChangeRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_p$19);
                        }
                        let _p$20;
                        if (_bind$6.$tag === 1) {
                          const _ok = _bind$6;
                          _p$20 = _ok._0;
                        } else {
                          const _err = _bind$6;
                          _p$13 = _err._0;
                          break _L$6;
                        }
                        _p$14.buf[_p$17] = _p$20;
                        _tmp$2 = _p$17 + 1 | 0;
                        continue;
                      } else {
                        break;
                      }
                    }
                    _bind$5 = new _M0DTPC16result6ResultGRPB5ArrayGRP214newtype_2dstar17sqlite__changeset6ChangeERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(_p$14);
                    break _L$5;
                  }
                  _bind$5 = new _M0DTPC16result6ResultGRPB5ArrayGRP214newtype_2dstar17sqlite__changeset6ChangeERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_p$13);
                }
                let _p$14;
                if (_bind$5.$tag === 1) {
                  const _ok = _bind$5;
                  _p$14 = _ok._0;
                } else {
                  const _err = _bind$5;
                  _p$10 = _err._0;
                  break _L$4;
                }
                _bind$4 = new _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5TableRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(new _M0TP214newtype_2dstar17sqlite__changeset5Table(_p$9.raw_name, _p$9.pk, _p$14));
                break _L$3;
              }
              _bind$4 = new _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5TableRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_p$10);
            }
            let _p$11;
            if (_bind$4.$tag === 1) {
              const _ok = _bind$4;
              _p$11 = _ok._0;
            } else {
              const _err = _bind$4;
              _p$4 = _err._0;
              break _L$2;
            }
            _p$5.buf[_p$8] = _p$11;
            _tmp = _p$8 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        _bind$3 = new _M0DTPC16result6ResultGRPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(_p$5);
        break _L;
      }
      _bind$3 = new _M0DTPC16result6ResultGRPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_p$4);
    }
    let tables;
    if (_bind$3.$tag === 1) {
      const _ok = _bind$3;
      tables = _ok._0;
    } else {
      return _bind$3;
    }
    return new _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(_M0MP214newtype_2dstar17sqlite__changeset5Batch3new(1, tables));
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Change9map__rows(self, f) {
    const _bind$2 = self.op;
    let op;
    switch (_bind$2.$tag) {
      case 0: {
        const _Insert = _bind$2;
        const _row = _Insert._0;
        op = new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Insert(f(_row));
        break;
      }
      case 1: {
        const _Delete = _bind$2;
        const _row$2 = _Delete._0;
        op = new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Delete(f(_row$2));
        break;
      }
      case 2: {
        const _Update = _bind$2;
        const _old = _Update._0;
        const _new = _Update._1;
        op = new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Update(f(_old), f(_new));
        break;
      }
      case 3: {
        const _PatchDelete = _bind$2;
        const _keys = _PatchDelete._0;
        op = new _M0DTP214newtype_2dstar17sqlite__changeset2Op11PatchDelete(f(_keys));
        break;
      }
      default: {
        const _PatchUpdate = _bind$2;
        const _row$3 = _PatchUpdate._0;
        op = new _M0DTP214newtype_2dstar17sqlite__changeset2Op11PatchUpdate(f(_row$3));
      }
    }
    return new _M0TP214newtype_2dstar17sqlite__changeset6Change(self.indirect, op);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Change4copy(self) {
    return _M0MP214newtype_2dstar17sqlite__changeset6Change9map__rows(self, (row) => _M0MPC15array5Array4copyGRP214newtype_2dstar17sqlite__changeset4CellE(row));
  }
  function _M0FP214newtype_2dstar17sqlite__changeset11valid__utf8(bytes) {
    let i = 0;
    while (true) {
      if (i < (bytes.end - bytes.start | 0)) {
        const _bind$2 = i;
        if (_bind$2 < 0 || _bind$2 >= (bytes.end - bytes.start | 0)) {
          $panic();
        }
        const lead = bytes.buf[bytes.start + _bind$2 | 0];
        i = i + 1 | 0;
        if (lead < 128) {
          continue;
        }
        if (lead < 194 || lead > 244) {
          return false;
        }
        const rest = lead < 224 ? 1 : lead < 240 ? 2 : 3;
        if (rest > ((bytes.end - bytes.start | 0) - i | 0)) {
          return false;
        }
        const _bind$3 = i;
        if (_bind$3 < 0 || _bind$3 >= (bytes.end - bytes.start | 0)) {
          $panic();
        }
        const second = bytes.buf[bytes.start + _bind$3 | 0];
        if (lead === 224 && second < 160 || (lead === 237 && second >= 160 || (lead === 240 && second < 144 || lead === 244 && second > 143))) {
          return false;
        }
        let _tmp = 0;
        while (true) {
          const _ = _tmp;
          if (_ < rest) {
            const _bind$4 = i;
            if (_bind$4 < 0 || _bind$4 >= (bytes.end - bytes.start | 0)) {
              $panic();
            }
            if ((bytes.buf[bytes.start + _bind$4 | 0] & 192) !== 128) {
              return false;
            }
            i = i + 1 | 0;
            _tmp = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        continue;
      } else {
        break;
      }
    }
    return true;
  }
  function _M0FP214newtype_2dstar17sqlite__changeset12strict__text(bytes) {
    if (_M0FP214newtype_2dstar17sqlite__changeset11valid__utf8(bytes)) {
      let _try_err;
      _L: {
        const _bind$2 = _M0FPC28encoding4utf814decode_2einner(bytes, false);
        if (_bind$2.$tag === 1) {
          const _ok = _bind$2;
          return _ok._0;
        } else {
          const _err = _bind$2;
          _try_err = _err._0;
          break _L;
        }
      }
      return undefined;
    } else {
      return undefined;
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset5Tally3new(table) {
    return new _M0TP214newtype_2dstar17sqlite__changeset5Tally(table, _M0MP214newtype_2dstar17sqlite__changeset5Table11pk__columns(table), 0, 0, 0, 0, 0, Number(BigInt.asIntN(32, _M0FP214newtype_2dstar17sqlite__changeset12header__size(table))) | 0, 0);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset5Tally3add(self, change) {
    if (change.indirect) {
      self.indirect = self.indirect + 1 | 0;
    }
    self.patch = self.patch + 2 | 0;
    const _bind$2 = change.op;
    switch (_bind$2.$tag) {
      case 0: {
        const _Insert = _bind$2;
        const _row = _Insert._0;
        self.inserts = self.inserts + 1 | 0;
        self.cells = self.cells + _row.len | 0;
        const _bind$3 = _row.len;
        const _bind$4 = _row.buf;
        let _tmp = 0;
        while (true) {
          const _ = _tmp;
          if (_ < _bind$3) {
            const cell = _bind$4[_];
            self.patch = self.patch + (Number(BigInt.asIntN(32, _M0FP214newtype_2dstar17sqlite__changeset10cell__size(cell))) | 0) | 0;
            _tmp = _ + 1 | 0;
            continue;
          } else {
            return;
          }
        }
      }
      case 1: {
        const _Delete = _bind$2;
        const _row$2 = _Delete._0;
        self.deletes = self.deletes + 1 | 0;
        self.cells = self.cells + _row$2.len | 0;
        self.dropped = self.dropped + (_row$2.len - self.keys.len | 0) | 0;
        const _bind$5 = self.keys;
        const _bind$6 = _bind$5.len;
        const _bind$7 = _bind$5.buf;
        let _tmp$2 = 0;
        while (true) {
          const _ = _tmp$2;
          if (_ < _bind$6) {
            const col = _bind$7[_];
            const _tmp$3 = self.patch;
            if (col < 0 || col >= _row$2.len) {
              $panic();
            }
            self.patch = _tmp$3 + (Number(BigInt.asIntN(32, _M0FP214newtype_2dstar17sqlite__changeset10cell__size(_row$2.buf[col]))) | 0) | 0;
            _tmp$2 = _ + 1 | 0;
            continue;
          } else {
            return;
          }
        }
      }
      case 2: {
        const _Update = _bind$2;
        const _old = _Update._0;
        const _new = _Update._1;
        self.updates = self.updates + 1 | 0;
        self.cells = self.cells + (_old.len + _new.len | 0) | 0;
        const _bind$8 = _old.len;
        let _tmp$3 = 0;
        while (true) {
          const col = _tmp$3;
          if (col < _bind$8) {
            let _tmp$4;
            if (!_M0MP214newtype_2dstar17sqlite__changeset5Table6is__pk(self.header, col)) {
              if (col < 0 || col >= _old.len) {
                $panic();
              }
              const _bind$9 = _old.buf[col];
              let _tmp$5;
              if (_bind$9.$tag === 0) {
                _tmp$5 = true;
              } else {
                _tmp$5 = false;
              }
              _tmp$4 = !_tmp$5;
            } else {
              _tmp$4 = false;
            }
            if (_tmp$4) {
              self.dropped = self.dropped + 1 | 0;
            }
            self.patch = self.patch + (Number(BigInt.asIntN(32, _M0FP214newtype_2dstar17sqlite__changeset10cell__size(_M0FP214newtype_2dstar17sqlite__changeset12patch__field(self.header, _old, _new, col)))) | 0) | 0;
            _tmp$3 = col + 1 | 0;
            continue;
          } else {
            return;
          }
        }
      }
      case 3: {
        const _PatchDelete = _bind$2;
        const _keys = _PatchDelete._0;
        self.deletes = self.deletes + 1 | 0;
        self.cells = self.cells + _keys.len | 0;
        return;
      }
      default: {
        const _PatchUpdate = _bind$2;
        const _row$3 = _PatchUpdate._0;
        self.updates = self.updates + 1 | 0;
        self.cells = self.cells + _row$3.len | 0;
        return;
      }
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset5Tally6finish(self, format, length) {
    const _tmp = self.header.raw_name;
    const _tmp$2 = self.header.pk;
    const _p$3 = self.header;
    return new _M0TP214newtype_2dstar17sqlite__changeset12TableSummary(_tmp, _tmp$2, _p$3.pk.length, self.keys, (self.inserts + self.deletes | 0) + self.updates | 0, self.inserts, self.deletes, self.updates, self.indirect, self.cells, length, _M0IP214newtype_2dstar17sqlite__changeset6FormatPB2Eq5equal(format, 1) ? length : self.patch, self.dropped);
  }
  function _M0FP214newtype_2dstar17sqlite__changeset10fold__name(name) {
    return _M0MPC15bytes5Bytes5makei(name.length, (i) => {
      const b = i >>> 0 < name.length ? name[i] : $oob();
      return b >= 65 && b <= 90 ? (b + 32 | 0) & 255 : b;
    });
  }
  function _M0FP214newtype_2dstar17sqlite__changeset6totals(format, tables) {
    const _bind$2 = [];
    const names = _M0MPB3Map3MapGzbE(new _M0TPB9ArrayViewGUzbEE(_bind$2, 0, 0), undefined);
    let inserts = 0;
    let updates = 0;
    let deletes = 0;
    let indirect = 0;
    let cells = 0;
    let wire_bytes = 0;
    let patch_bytes = 0;
    let dropped_old_values = 0;
    const _bind$3 = tables.len;
    const _bind$4 = tables.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$3) {
        const t = _bind$4[_];
        _M0MPB3Map3setGzbE(names, _M0FP214newtype_2dstar17sqlite__changeset10fold__name(t.raw_name), true);
        inserts = inserts + t.inserts | 0;
        updates = updates + t.updates | 0;
        deletes = deletes + t.deletes | 0;
        indirect = indirect + t.indirect | 0;
        cells = cells + t.cells | 0;
        wire_bytes = wire_bytes + t.wire_bytes | 0;
        patch_bytes = patch_bytes + t.patch_bytes | 0;
        dropped_old_values = dropped_old_values + t.dropped_old_values | 0;
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0TP214newtype_2dstar17sqlite__changeset7Summary(format, tables.len, tables, names.size !== tables.len, (inserts + updates | 0) + deletes | 0, inserts, deletes, updates, indirect, cells, wire_bytes, patch_bytes, dropped_old_values);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Limits7default() {
    return _M0MP214newtype_2dstar17sqlite__changeset6Limits11new_2einner(16777216, 2000, 1000000, 4096);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Reader6column(self) {
    if (self.opcode === 9 && _M0IPC16option6OptionPB2Eq5equalGRP214newtype_2dstar17sqlite__changeset6FormatE(self.format, _M0MP214newtype_2dstar17sqlite__changeset6Reader6columnN6constrS3775)) {
      const _bind$2 = self.keys;
      const _bind$3 = self.slot;
      if (_bind$3 < 0 || _bind$3 >= _bind$2.len) {
        $panic();
      }
      return _bind$2.buf[_bind$3];
    } else {
      return self.slot >= self.pk.length ? self.slot - self.pk.length | 0 : self.slot;
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, code, pos, row, col) {
    return new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(code, pos, self.ti >= 0 ? self.ti : undefined, row ? self.ri : undefined, col, self.streaming ? BigInt.asUintN(64, BigInt(pos)) : undefined);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Reader10end__input(self) {
    const _bind$2 = _M0MP214newtype_2dstar17sqlite__changeset6Limits8validate(self.limits);
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _ok._0;
    } else {
      return _bind$2;
    }
    const at = Number(BigInt.asIntN(32, self.consumed)) | 0;
    _L: {
      const _bind$3 = self.phase;
      switch (_bind$3) {
        case 0: {
          if (self.strict && (self.ti >= 0 && self.ri === 0)) {
            return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10EmptyGroup__, at, false, undefined));
          } else {
            return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(undefined);
          }
        }
        case 5: {
          break _L;
        }
        case 6: {
          break _L;
        }
        case 7: {
          break _L;
        }
        case 4: {
          return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13UnexpectedEof__, at, true, undefined));
        }
        default: {
          return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13UnexpectedEof__, at, false, undefined));
        }
      }
    }
    return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13UnexpectedEof__, at, true, _M0MP214newtype_2dstar17sqlite__changeset6Reader6column(self)));
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Reader6accept(self, cell, emit) {
    if (self.slot < self.pk.length) {
      _M0MPC15array5Array4pushGRPC16string10StringViewE(self.first, cell);
    } else {
      _M0MPC15array5Array4pushGRPC16string10StringViewE(self.second, cell);
    }
    self.slot = self.slot + 1 | 0;
    self.phase = 5;
    if (self.slot !== self.slots) {
      return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(true);
    }
    const _bind$2 = self.opcode;
    let op;
    switch (_bind$2) {
      case 18: {
        op = new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Insert(self.first);
        break;
      }
      case 9: {
        op = _M0IPC16option6OptionPB2Eq5equalGRP214newtype_2dstar17sqlite__changeset6FormatE(self.format, _M0MP214newtype_2dstar17sqlite__changeset6Reader6acceptN6constrS3788) ? new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Delete(self.first) : new _M0DTP214newtype_2dstar17sqlite__changeset2Op11PatchDelete(self.first);
        break;
      }
      default: {
        if (!self.modified && (_M0IPC16option6OptionPB2Eq5equalGRP214newtype_2dstar17sqlite__changeset6FormatE(self.format, _M0MP214newtype_2dstar17sqlite__changeset6Reader6acceptN6constrS3789) || self.strict)) {
          return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidUpdate__, self.row_start, true, undefined));
        }
        op = _M0IPC16option6OptionPB2Eq5equalGRP214newtype_2dstar17sqlite__changeset6FormatE(self.format, _M0MP214newtype_2dstar17sqlite__changeset6Reader6acceptN6constrS3790) ? new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Update(self.first, self.second) : new _M0DTP214newtype_2dstar17sqlite__changeset2Op11PatchUpdate(self.first);
      }
    }
    self.first = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset4CellE([], 0);
    self.second = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset4CellE([], 0);
    self.ri = self.ri + 1 | 0;
    self.phase = 0;
    return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(emit(new _M0DTP214newtype_2dstar17sqlite__changeset11StreamEvent3Row(new _M0TP214newtype_2dstar17sqlite__changeset6Change(self.indirect, op), BigInt.asUintN(64, BigInt(self.row_start)))));
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Reader8boundary(self, b, at) {
    if (b === 84 || b === 80) {
      if (self.strict && (self.ti >= 0 && self.ri === 0)) {
        return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10EmptyGroup__, at, false, undefined));
      }
      self.ti = self.ti + 1 | 0;
      self.ri = 0;
      self.header_start = at;
      const fmt = b === 84 ? 0 : 1;
      const _bind$2 = self.format;
      if (_bind$2 === undefined) {
      } else {
        const _Some = _bind$2;
        const _f = _Some;
        if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset6FormatE(_f, fmt)) {
          return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14FormatMismatch__, at, false, undefined));
        }
      }
      if (self.ti >= self.limits.max_tables) {
        return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13LimitExceeded(3, self.limits.max_tables, self.ti + 1 | 0), at, false, undefined));
      }
      self.format = fmt;
      const _p$3 = at + 1 | 0;
      self.phase = 1;
      self.var_start = _p$3;
      self.var_count = 0;
      self.var_value = 0;
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(undefined);
    }
    if (self.ti < 0) {
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidHeader__, at, false, undefined));
    }
    const width = self.pk.length;
    let n;
    switch (b) {
      case 18: {
        n = width;
        break;
      }
      case 9: {
        n = _M0IPC16option6OptionPB2Eq5equalGRP214newtype_2dstar17sqlite__changeset6FormatE(self.format, _M0MP214newtype_2dstar17sqlite__changeset6Reader8boundaryN6constrS3799) ? self.keys.len : width;
        break;
      }
      case 23: {
        n = _M0IPC16option6OptionPB2Eq5equalGRP214newtype_2dstar17sqlite__changeset6FormatE(self.format, _M0MP214newtype_2dstar17sqlite__changeset6Reader8boundaryN6constrS3800) ? Math.imul(width, 2) | 0 : width;
        break;
      }
      default: {
        return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode16InvalidOperation__, at, true, undefined));
      }
    }
    if (n > (self.limits.max_cells - self.cells | 0)) {
      const _tmp = self.limits.max_cells;
      const _p$3 = BigInt.asUintN(64, BigInt.asUintN(64, BigInt(self.cells)) + BigInt.asUintN(64, BigInt(n)));
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13LimitExceeded(2, _tmp, BigInt.asIntN(64, _p$3) > BigInt.asIntN(64, 2147483647n) ? 2147483647 : Number(BigInt.asIntN(32, _p$3)) | 0), at, true, undefined));
    }
    self.cells = self.cells + n | 0;
    self.slots = n;
    self.row_start = at;
    self.opcode = b;
    self.modified = false;
    self.slot = 0;
    self.phase = 4;
    return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(undefined);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Reader13length__error(self, code) {
    return _M0IP214newtype_2dstar17sqlite__changeset5PhasePB2Eq5equal(self.phase, 1) ? _M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, code, self.var_start, false, undefined) : _M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, code, self.var_start, true, _M0MP214newtype_2dstar17sqlite__changeset6Reader6column(self));
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Reader12length__byte(self, b, notes) {
    if (self.var_count === 0 && b === 128) {
      if (self.strict) {
        return new _M0DTPC16result6ResultGOiRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader13length__error(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode18NonCanonicalVarint__));
      }
      if (notes === undefined) {
      } else {
        const _Some = notes;
        const _out = _Some;
        _M0MPC15array5Array4pushGRPC16string10StringViewE(_out, new _M0TP214newtype_2dstar17sqlite__changeset11LintWarning(_M0DTP214newtype_2dstar17sqlite__changeset8LintCode16NonMinimalLength__, self.var_start, self.ti, _M0IP214newtype_2dstar17sqlite__changeset5PhasePB2Eq5equal(self.phase, 6) ? self.ri : undefined, _M0IP214newtype_2dstar17sqlite__changeset5PhasePB2Eq5equal(self.phase, 6) ? _M0MP214newtype_2dstar17sqlite__changeset6Reader6column(self) : undefined));
      }
    }
    const last = self.var_count === 8;
    const radix = last ? 256 : 128;
    const g = b & (radix - 1 | 0);
    if (self.var_value > ((2147483647 - g | 0) / radix | 0)) {
      return new _M0DTPC16result6ResultGOiRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader13length__error(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14VarintOverflow__));
    }
    self.var_value = (Math.imul(self.var_value, radix) | 0) + g | 0;
    self.var_count = self.var_count + 1 | 0;
    if (last || b < 128) {
      return new _M0DTPC16result6ResultGOiRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(self.var_value);
    }
    const next = self.var_count === 8 ? 256 : 128;
    if (self.var_value > (2147483647 / next | 0)) {
      return new _M0DTPC16result6ResultGOiRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader13length__error(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14VarintOverflow__));
    }
    return new _M0DTPC16result6ResultGOiRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(undefined);
  }
  function _M0FP214newtype_2dstar17sqlite__changeset11dense__keys(pk, keys) {
    const seen = _M0MPC15array5Array4makeGbE(keys.len + 1 | 0, false);
    const _bind$2 = keys.len;
    const _bind$3 = keys.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const col = _bind$3[_];
        const ordinal = col >>> 0 < pk.length ? pk[col] : $oob();
        let _tmp$2;
        if (ordinal > keys.len) {
          _tmp$2 = true;
        } else {
          if (ordinal < 0 || ordinal >= seen.len) {
            $panic();
          }
          _tmp$2 = seen.buf[ordinal];
        }
        if (_tmp$2) {
          return false;
        }
        if (ordinal < 0 || ordinal >= seen.len) {
          $panic();
        }
        seen.buf[ordinal] = true;
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return true;
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Reader8read__pk(self, bytes, next) {
    self.pk = _M0MPC15bytes9BytesView9to__owned(bytes);
    self.keys = _M0FP214newtype_2dstar17sqlite__changeset14physical__keys(self.pk);
    let _tmp;
    const _p$3 = self.keys;
    if (_p$3.len === 0) {
      _tmp = true;
    } else {
      _tmp = self.keys.len > 255 || self.strict && !_M0FP214newtype_2dstar17sqlite__changeset11dense__keys(self.pk, self.keys);
    }
    if (_tmp) {
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode17InvalidPrimaryKey__, next - self.pk.length | 0, false, undefined));
    }
    self.name_start = next;
    self.phase = 3;
    return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(undefined);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Reader11read__width(self, n) {
    if (n === 0 || n > 32767) {
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14InvalidColumns__, self.var_start, false, undefined));
    }
    if (n > self.limits.max_columns) {
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13LimitExceeded(1, self.limits.max_columns, n), self.var_start, false, undefined));
    }
    self.need = n;
    self.phase = 2;
    return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(undefined);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Reader11start__cell(self, b, at) {
    const col = _M0MP214newtype_2dstar17sqlite__changeset6Reader6column(self);
    if (b > 5) {
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode10InvalidTag__, at, true, col));
    }
    const _tmp = self.pk;
    const key = (col >>> 0 < _tmp.length ? _tmp[col] : $oob()) !== 0;
    const after = self.slot >= self.pk.length;
    if (self.strict && (after && (key && b !== 0))) {
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13InvalidUpdate__, at, true, col));
    }
    const _tmp$2 = self.opcode !== 23;
    let _tmp$3;
    if (after) {
      const _bind$2 = self.first;
      if (col < 0 || col >= _bind$2.len) {
        $panic();
      }
      const _bind$3 = _bind$2.buf[col];
      let _tmp$4;
      if (_bind$3.$tag === 0) {
        _tmp$4 = true;
      } else {
        _tmp$4 = false;
      }
      _tmp$3 = !_tmp$4;
    } else {
      _tmp$3 = false;
    }
    const _bind$2 = _M0FP214newtype_2dstar17sqlite__changeset14field__problem(key, _tmp$2, after, _tmp$3, b === 0, b === 5);
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const _code = _Some;
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _code, at, true, col));
    }
    if (self.opcode === 23 && (b !== 0 && (after || !key && _M0IPC16option6OptionPB2Eq5equalGRP214newtype_2dstar17sqlite__changeset6FormatE(self.format, _M0MP214newtype_2dstar17sqlite__changeset6Reader11start__cellN6constrS3835)))) {
      self.modified = true;
    }
    self.tag = b;
    return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(undefined);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Reader5value(self, bytes) {
    if (self.tag === 1 || self.tag === 2) {
      let bits = 0n;
      let _tmp = 0;
      while (true) {
        const i = _tmp;
        if (i < 8) {
          const _tmp$2 = BigInt.asUintN(64, bits << BigInt(8 & 63));
          if (i < 0 || i >= (bytes.end - bytes.start | 0)) {
            $panic();
          }
          bits = BigInt.asUintN(64, _tmp$2 | _M0MPC14byte4Byte10to__uint64(bytes.buf[bytes.start + i | 0]));
          _tmp = i + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      return self.tag === 1 ? new _M0DTP214newtype_2dstar17sqlite__changeset4Cell7Integer(bits) : new _M0DTP214newtype_2dstar17sqlite__changeset4Cell8RealBits(bits);
    } else {
      let view;
      if (self.streaming) {
        const _bind$2 = _M0MPC15bytes9BytesView9to__owned(bytes);
        view = new _M0TPC15bytes9BytesView(_bind$2, 0, _bind$2.length);
      } else {
        view = bytes;
      }
      return self.tag === 3 ? new _M0DTP214newtype_2dstar17sqlite__changeset4Cell4Text(view) : new _M0DTP214newtype_2dstar17sqlite__changeset4Cell4Blob(view);
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset7Scratch8complete(self, tail) {
    const _p$3 = self.buf;
    if (_p$3.len === 0) {
      return tail;
    }
    _M0MPC16buffer6Buffer16write__bytesview(self.buf, tail);
    const result = _M0MPC16buffer6Buffer9to__bytes(self.buf);
    self.buf = _M0MPC16buffer6Buffer14Buffer_2einner(0);
    return new _M0TPC15bytes9BytesView(result, 0, result.length);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Reader4feed(self, input, notes, emit) {
    const _bind$2 = _M0MP214newtype_2dstar17sqlite__changeset6Limits8validate(self.limits);
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _ok._0;
    } else {
      return _bind$2;
    }
    const base = Number(BigInt.asIntN(32, self.consumed)) | 0;
    const _p$3 = input.end - input.start | 0;
    const _p$4 = self.limits.max_bytes - base | 0;
    const end = _p$3 < _p$4 ? _p$3 : _p$4;
    const pos = new _M0TPB8MutLocalGiE(0);
    let _err;
    _L: {
      _L$2: while (true) {
        if (pos.val < end) {
          const at = base + pos.val | 0;
          const _bind$3 = pos.val;
          if (_bind$3 < 0 || _bind$3 >= (input.end - input.start | 0)) {
            $panic();
          }
          const b = input.buf[input.start + _bind$3 | 0];
          _L$3: {
            _L$4: {
              _L$5: {
                _L$6: {
                  const _bind$4 = self.phase;
                  switch (_bind$4) {
                    case 0: {
                      const _bind$5 = _M0MP214newtype_2dstar17sqlite__changeset6Reader8boundary(self, b, at);
                      if (_bind$5.$tag === 1) {
                        const _ok = _bind$5;
                        _ok._0;
                      } else {
                        const _err$2 = _bind$5;
                        _err = _err$2._0;
                        break _L;
                      }
                      break;
                    }
                    case 1: {
                      break _L$6;
                    }
                    case 6: {
                      break _L$6;
                    }
                    case 2: {
                      break _L$4;
                    }
                    case 7: {
                      break _L$4;
                    }
                    case 3: {
                      const start = pos.val;
                      while (true) {
                        let _tmp;
                        if (pos.val < end) {
                          const _bind$6 = pos.val;
                          if (_bind$6 < 0 || _bind$6 >= (input.end - input.start | 0)) {
                            $panic();
                          }
                          _tmp = input.buf[input.start + _bind$6 | 0] !== 0;
                        } else {
                          _tmp = false;
                        }
                        if (_tmp) {
                          pos.val = pos.val + 1 | 0;
                          continue;
                        } else {
                          break;
                        }
                      }
                      if (pos.val === end) {
                        const _tmp = self.scratch.buf;
                        const _bind$6 = pos.val;
                        const _bind$7 = input.end - input.start | 0;
                        const _bind$8 = start < 0 ? 0 : start > _bind$7 ? _bind$7 : start;
                        const _bind$9 = _bind$6 < 0 ? 0 : _bind$6 > _bind$7 ? _bind$7 : _bind$6;
                        _M0MPC16buffer6Buffer16write__bytesview(_tmp, new _M0TPC15bytes9BytesView(input.buf, input.start + _bind$8 | 0, input.start + (_bind$9 > _bind$8 ? _bind$9 : _bind$8) | 0));
                        break _L$2;
                      }
                      const _tmp = self.scratch;
                      const _bind$6 = pos.val;
                      const _bind$7 = input.end - input.start | 0;
                      const _bind$8 = start < 0 ? 0 : start > _bind$7 ? _bind$7 : start;
                      const _bind$9 = _bind$6 < 0 ? 0 : _bind$6 > _bind$7 ? _bind$7 : _bind$6;
                      const name = _M0MP214newtype_2dstar17sqlite__changeset7Scratch8complete(_tmp, new _M0TPC15bytes9BytesView(input.buf, input.start + _bind$8 | 0, input.start + (_bind$9 > _bind$8 ? _bind$9 : _bind$8) | 0));
                      if (self.strict && ((name.end - name.start | 0) === 0 || !_M0FP214newtype_2dstar17sqlite__changeset11valid__utf8(name))) {
                        _err = _M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode11InvalidName__, self.name_start, false, undefined);
                        break _L;
                      }
                      const table = new _M0TP214newtype_2dstar17sqlite__changeset5Table(_M0MPC15bytes9BytesView9to__owned(name), self.pk, new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset6ChangeE([], 0));
                      self.phase = 0;
                      if (!emit(new _M0DTP214newtype_2dstar17sqlite__changeset11StreamEvent11TableHeader(_M0MPC16option6Option10unwrap__orGRP214newtype_2dstar17sqlite__changeset6FormatE(self.format, 0), table, BigInt.asUintN(64, BigInt(self.header_start))))) {
                        self.consumed = BigInt.asUintN(64, self.consumed + BigInt.asUintN(64, BigInt(pos.val)));
                        return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(false);
                      }
                      break;
                    }
                    case 4: {
                      if (b > 1) {
                        _err = _M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode15InvalidIndirect__, at, true, undefined);
                        break _L;
                      }
                      self.indirect = b === 1;
                      self.phase = 5;
                      break;
                    }
                    default: {
                      const _bind$10 = _M0MP214newtype_2dstar17sqlite__changeset6Reader11start__cell(self, b, at);
                      if (_bind$10.$tag === 1) {
                        const _ok = _bind$10;
                        _ok._0;
                      } else {
                        const _err$2 = _bind$10;
                        _err = _err$2._0;
                        break _L;
                      }
                      _L$7: {
                        _L$8: {
                          _L$9: {
                            _L$10: {
                              switch (b) {
                                case 0: {
                                  break _L$10;
                                }
                                case 5: {
                                  break _L$10;
                                }
                                case 1: {
                                  break _L$8;
                                }
                                case 2: {
                                  break _L$8;
                                }
                                default: {
                                  const _p$5 = at + 1 | 0;
                                  self.phase = 6;
                                  self.var_start = _p$5;
                                  self.var_count = 0;
                                  self.var_value = 0;
                                }
                              }
                              break _L$9;
                            }
                            const _bind$11 = _M0MP214newtype_2dstar17sqlite__changeset6Reader6accept(self, b === 0 ? _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__ : _M0DTP214newtype_2dstar17sqlite__changeset4Cell4Null__, emit);
                            let _tmp$2;
                            if (_bind$11.$tag === 1) {
                              const _ok = _bind$11;
                              _tmp$2 = _ok._0;
                            } else {
                              const _err$2 = _bind$11;
                              _err = _err$2._0;
                              break _L;
                            }
                            if (!_tmp$2) {
                              self.consumed = BigInt.asUintN(64, self.consumed + BigInt.asUintN(64, BigInt(pos.val)));
                              return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(false);
                            }
                          }
                          break _L$7;
                        }
                        self.need = 8;
                        self.phase = 7;
                      }
                    }
                  }
                  break _L$5;
                }
                const _bind$4 = _M0MP214newtype_2dstar17sqlite__changeset6Reader12length__byte(self, b, notes);
                let _bind$5;
                if (_bind$4.$tag === 1) {
                  const _ok = _bind$4;
                  _bind$5 = _ok._0;
                } else {
                  const _err$2 = _bind$4;
                  _err = _err$2._0;
                  break _L;
                }
                if (_bind$5 === undefined) {
                } else {
                  const _Some = _bind$5;
                  const _n = _Some;
                  if (_M0IP214newtype_2dstar17sqlite__changeset5PhasePB2Eq5equal(self.phase, 1)) {
                    const _bind$6 = _M0MP214newtype_2dstar17sqlite__changeset6Reader11read__width(self, _n);
                    if (_bind$6.$tag === 1) {
                      const _ok = _bind$6;
                      _ok._0;
                    } else {
                      const _err$2 = _bind$6;
                      _err = _err$2._0;
                      break _L;
                    }
                  } else {
                    if (_n === 0) {
                      const _bind$6 = _M0MP214newtype_2dstar17sqlite__changeset6Reader6accept(self, _M0MP214newtype_2dstar17sqlite__changeset6Reader5value(self, _M0MP214newtype_2dstar17sqlite__changeset6Reader4feedN6recordS3858), emit);
                      let _tmp;
                      if (_bind$6.$tag === 1) {
                        const _ok = _bind$6;
                        _tmp = _ok._0;
                      } else {
                        const _err$2 = _bind$6;
                        _err = _err$2._0;
                        break _L;
                      }
                      if (!_tmp) {
                        self.consumed = BigInt.asUintN(64, self.consumed + BigInt.asUintN(64, BigInt(pos.val)));
                        return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(false);
                      }
                    } else {
                      self.need = _n;
                      self.phase = 7;
                    }
                  }
                }
              }
              break _L$3;
            }
            const _p$5 = self.need;
            const _p$6 = end - pos.val | 0;
            const count = _p$5 < _p$6 ? _p$5 : _p$6;
            const _bind$4 = pos.val;
            const _bind$5 = pos.val + count | 0;
            const _bind$6 = input.end - input.start | 0;
            const _bind$7 = _bind$4 < 0 ? 0 : _bind$4 > _bind$6 ? _bind$6 : _bind$4;
            const _bind$8 = _bind$5 < 0 ? 0 : _bind$5 > _bind$6 ? _bind$6 : _bind$5;
            const piece = new _M0TPC15bytes9BytesView(input.buf, input.start + _bind$7 | 0, input.start + (_bind$8 > _bind$7 ? _bind$8 : _bind$7) | 0);
            pos.val = pos.val + (count - 1 | 0) | 0;
            self.need = self.need - count | 0;
            if (self.need !== 0) {
              _M0MPC16buffer6Buffer16write__bytesview(self.scratch.buf, piece);
            } else {
              const all = _M0MP214newtype_2dstar17sqlite__changeset7Scratch8complete(self.scratch, piece);
              if (_M0IP214newtype_2dstar17sqlite__changeset5PhasePB2Eq5equal(self.phase, 2)) {
                const _bind$9 = _M0MP214newtype_2dstar17sqlite__changeset6Reader8read__pk(self, all, at + count | 0);
                if (_bind$9.$tag === 1) {
                  const _ok = _bind$9;
                  _ok._0;
                } else {
                  const _err$2 = _bind$9;
                  _err = _err$2._0;
                  break _L;
                }
              } else {
                const _bind$9 = _M0MP214newtype_2dstar17sqlite__changeset6Reader6accept(self, _M0MP214newtype_2dstar17sqlite__changeset6Reader5value(self, all), emit);
                let _tmp;
                if (_bind$9.$tag === 1) {
                  const _ok = _bind$9;
                  _tmp = _ok._0;
                } else {
                  const _err$2 = _bind$9;
                  _err = _err$2._0;
                  break _L;
                }
                if (!_tmp) {
                  self.consumed = BigInt.asUintN(64, self.consumed + BigInt.asUintN(64, BigInt(pos.val)));
                  return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(false);
                }
              }
            }
          }
          pos.val = pos.val + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      if (pos.val < (input.end - input.start | 0)) {
        const limit = self.limits.max_bytes;
        const _p$5 = BigInt.asUintN(64, BigInt.asUintN(64, BigInt(limit)) + 1n);
        _err = _M0MP214newtype_2dstar17sqlite__changeset6Reader15problem_2einner(self, new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13LimitExceeded(0, limit, BigInt.asIntN(64, _p$5) > BigInt.asIntN(64, 2147483647n) ? 2147483647 : Number(BigInt.asIntN(32, _p$5)) | 0), limit, false, undefined);
        break _L;
      }
      self.consumed = BigInt.asUintN(64, self.consumed + BigInt.asUintN(64, BigInt(pos.val)));
      return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(true);
    }
    self.consumed = BigInt.asUintN(64, self.consumed + BigInt.asUintN(64, BigInt(pos.val)));
    return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_err);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Reader11new_2einner(format, mode, limits, streaming) {
    return new _M0TP214newtype_2dstar17sqlite__changeset6Reader(limits, _M0IP214newtype_2dstar17sqlite__changeset10DecodeModePB2Eq5equal(mode, 1), streaming, format, 0n, 0, new _M0TP214newtype_2dstar17sqlite__changeset7Scratch(_M0MPC16buffer6Buffer14Buffer_2einner(0)), 0, 0, 0, -1, 0, 0, 0, $bytes_literal$1, new _M0TPB5ArrayGiE([], 0), 0, 0, false, new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset4CellE([], 0), new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset4CellE([], 0), 0, 0, 0, false, 0, 0);
  }
  function _M0FP214newtype_2dstar17sqlite__changeset13visit_2einner(input, consume, format, mode, limits) {
    const reader = _M0MP214newtype_2dstar17sqlite__changeset6Reader11new_2einner(format, mode, limits, false);
    const _bind$2 = _M0MP214newtype_2dstar17sqlite__changeset6Reader4feed(reader, input, undefined, consume);
    let _tmp;
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _tmp = _ok._0;
    } else {
      return _bind$2;
    }
    if (!_tmp) {
      return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(false);
    }
    const _bind$3 = _M0MP214newtype_2dstar17sqlite__changeset6Reader10end__input(reader);
    if (_bind$3.$tag === 1) {
      const _ok = _bind$3;
      _ok._0;
    } else {
      return _bind$3;
    }
    return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(consume(new _M0DTP214newtype_2dstar17sqlite__changeset11StreamEvent3End(reader.consumed)));
  }
  function _M0FP214newtype_2dstar17sqlite__changeset17summarize_2einner(input, format, mode, limits) {
    const tables = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset12TableSummaryE([], 0);
    const current = new _M0TPB8MutLocalGORP214newtype_2dstar17sqlite__changeset5TallyE(undefined);
    const start = new _M0TPB8MutLocalGiE(0);
    const fmt = new _M0TPB8MutLocalGRP214newtype_2dstar17sqlite__changeset6FormatE(_M0MPC16option6Option10unwrap__orGRP214newtype_2dstar17sqlite__changeset6FormatE(format, 0));
    const _bind$2 = _M0FP214newtype_2dstar17sqlite__changeset13visit_2einner(input, (event) => {
      switch (event.$tag) {
        case 0: {
          const _TableHeader = event;
          const _format = _TableHeader._0;
          const _table = _TableHeader._1;
          const _offset = _TableHeader._2;
          const _bind$3 = current.val;
          if (_bind$3 === undefined) {
          } else {
            const _Some = _bind$3;
            const _t = _Some;
            _M0MPC15array5Array4pushGRPC16string10StringViewE(tables, _M0MP214newtype_2dstar17sqlite__changeset5Tally6finish(_t, fmt.val, (Number(BigInt.asIntN(32, _offset)) | 0) - start.val | 0));
          }
          start.val = Number(BigInt.asIntN(32, _offset)) | 0;
          fmt.val = _format;
          current.val = _M0MP214newtype_2dstar17sqlite__changeset5Tally3new(_table);
          break;
        }
        case 1: {
          const _Row = event;
          const _change = _Row._0;
          const _bind$4 = current.val;
          if (_bind$4 === undefined) {
          } else {
            const _Some = _bind$4;
            const _t = _Some;
            _M0MP214newtype_2dstar17sqlite__changeset5Tally3add(_t, _change);
          }
          break;
        }
        default: {
          const _End = event;
          const _offset$2 = _End._0;
          const _bind$5 = current.val;
          if (_bind$5 === undefined) {
          } else {
            const _Some = _bind$5;
            const _t = _Some;
            _M0MPC15array5Array4pushGRPC16string10StringViewE(tables, _M0MP214newtype_2dstar17sqlite__changeset5Tally6finish(_t, fmt.val, (Number(BigInt.asIntN(32, _offset$2)) | 0) - start.val | 0));
          }
        }
      }
      return true;
    }, format, mode, limits);
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _ok._0;
    } else {
      return _bind$2;
    }
    return new _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset7SummaryRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(_M0FP214newtype_2dstar17sqlite__changeset6totals(fmt.val, tables));
  }
  function _M0FP214newtype_2dstar17sqlite__changeset9summarize(input, format, mode$46$opt, limits$46$opt) {
    let mode;
    if (mode$46$opt === undefined) {
      mode = 0;
    } else {
      const _Some = mode$46$opt;
      mode = _Some;
    }
    let limits;
    if (limits$46$opt === undefined) {
      limits = _M0MP214newtype_2dstar17sqlite__changeset6Limits7default();
    } else {
      const _Some = limits$46$opt;
      limits = _Some;
    }
    return _M0FP214newtype_2dstar17sqlite__changeset17summarize_2einner(input, format, mode, limits);
  }
  function _M0FP214newtype_2dstar17sqlite__changeset14detect__format(input) {
    _L: {
      const _bind$2 = _M0MPC15bytes9BytesView3get(input, 0);
      if (_bind$2 === -1) {
        break _L;
      } else {
        const _Some = _bind$2;
        const _x = _Some;
        switch (_x) {
          case 84: {
            return _M0FP214newtype_2dstar17sqlite__changeset14detect__formatN6constrS3948;
          }
          case 80: {
            return _M0FP214newtype_2dstar17sqlite__changeset14detect__formatN6constrS3949;
          }
          default: {
            break _L;
          }
        }
      }
    }
    return undefined;
  }
  function _M0MP214newtype_2dstar17sqlite__changeset4Cell10as__string(self) {
    if (self.$tag === 4) {
      const _Text = self;
      const _bytes = _Text._0;
      return _M0FP214newtype_2dstar17sqlite__changeset12strict__text(_bytes);
    } else {
      return undefined;
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset4Cell6detach(self) {
    switch (self.$tag) {
      case 4: {
        const _Text = self;
        const _v = _Text._0;
        const _bind$2 = _M0MPC15bytes9BytesView9to__owned(_v);
        return new _M0DTP214newtype_2dstar17sqlite__changeset4Cell4Text(new _M0TPC15bytes9BytesView(_bind$2, 0, _bind$2.length));
      }
      case 5: {
        const _Blob = self;
        const _v$2 = _Blob._0;
        const _bind$3 = _M0MPC15bytes9BytesView9to__owned(_v$2);
        return new _M0DTP214newtype_2dstar17sqlite__changeset4Cell4Blob(new _M0TPC15bytes9BytesView(_bind$3, 0, _bind$3.length));
      }
      default: {
        return self;
      }
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset6Change6detach(self) {
    return _M0MP214newtype_2dstar17sqlite__changeset6Change9map__rows(self, (row) => {
      const _p$3 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(row.len);
      const _p$4 = row.len;
      const _p$5 = row.buf;
      let _tmp = 0;
      while (true) {
        const _p$6 = _tmp;
        if (_p$6 < _p$4) {
          const _p$7 = _p$5[_p$6];
          const _p$8 = _M0MP214newtype_2dstar17sqlite__changeset4Cell6detach(_p$7);
          _p$3.buf[_p$6] = _p$8;
          _tmp = _p$6 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      return _p$3;
    });
  }
  function _M0MP214newtype_2dstar17sqlite__changeset5Table10name__utf8(self) {
    const _bind$2 = self.raw_name;
    return _M0FP214newtype_2dstar17sqlite__changeset12strict__text(new _M0TPC15bytes9BytesView(_bind$2, 0, _bind$2.length));
  }
  function _M0IP214newtype_2dstar17sqlite__changeset8LintCodePB4Show6output(self, logger) {
    logger.method_table.method_0(logger.self, _M0FPC15debug10to__stringGRP214newtype_2dstar17sqlite__changeset8LintCodeE(self));
  }
  function _M0MP214newtype_2dstar17sqlite__changeset12SessionError13change__index(self) {
    const _SessionError = self;
    return _SessionError._3;
  }
  function _M0MP214newtype_2dstar17sqlite__changeset12SessionError4code(self) {
    const _SessionError = self;
    return _SessionError._0;
  }
  function _M0MP214newtype_2dstar17sqlite__changeset12SessionError13column__index(self) {
    const _SessionError = self;
    return _SessionError._4;
  }
  function _M0MP214newtype_2dstar17sqlite__changeset12SessionError12table__index(self) {
    const _SessionError = self;
    return _SessionError._2;
  }
  function _M0MP214newtype_2dstar17sqlite__changeset5Batch4lint(self) {
    const _p$3 = self.length_notes;
    const _p$4 = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset11LintWarningE([], 0);
    const _p$5 = _p$3.len;
    const _p$6 = _p$3.buf;
    let notes;
    let _tmp = 0;
    while (true) {
      const _p$7 = _tmp;
      if (_p$7 < _p$5) {
        const _p$8 = _p$6[_p$7];
        const _p$9 = _M0MPC15array5Array3getGRP214newtype_2dstar17sqlite__changeset5TableE(self.tables, _p$8.table_index);
        let _tmp$2;
        if (_p$9 === undefined) {
          _tmp$2 = false;
        } else {
          const _p$10 = _p$9;
          const _p$11 = _p$10;
          const _p$12 = _p$8.change_index;
          let _tmp$3;
          if (_p$12 === undefined) {
            _tmp$3 = false;
          } else {
            const _p$13 = _p$12;
            const _p$14 = _p$13;
            _tmp$3 = _p$14 >= _p$11.changes.len;
          }
          if (!_tmp$3) {
            const _p$13 = _p$8.column_index;
            let _tmp$4;
            if (_p$13 === undefined) {
              _tmp$4 = false;
            } else {
              const _p$14 = _p$13;
              const _p$15 = _p$14;
              _tmp$4 = _p$15 >= _p$11.pk.length;
            }
            _tmp$2 = !_tmp$4;
          } else {
            _tmp$2 = false;
          }
        }
        if (_tmp$2) {
          _M0MPC15array5Array4pushGRPC16string10StringViewE(_p$4, _p$8);
        }
        _tmp = _p$7 + 1 | 0;
        continue;
      } else {
        notes = _p$4;
        break;
      }
    }
    let _try_err;
    _L: {
      _L$2: {
        const _bind$2 = _M0FP214newtype_2dstar17sqlite__changeset15validate__batch(self, _M0MP214newtype_2dstar17sqlite__changeset6Limits9unlimited());
        if (_bind$2.$tag === 1) {
          const _ok = _bind$2;
          _ok._0;
        } else {
          const _err = _bind$2;
          _try_err = _err._0;
          break _L$2;
        }
        break _L;
      }
      _M0MPC15array5Array4pushGRPC16string10StringViewE(notes, new _M0TP214newtype_2dstar17sqlite__changeset11LintWarning(new _M0DTP214newtype_2dstar17sqlite__changeset8LintCode14MalformedModel(_M0MP214newtype_2dstar17sqlite__changeset12SessionError4code(_try_err)), undefined, _M0MPC16option6Option10unwrap__orGiE(_M0MP214newtype_2dstar17sqlite__changeset12SessionError12table__index(_try_err), 0), _M0MP214newtype_2dstar17sqlite__changeset12SessionError13change__index(_try_err), _M0MP214newtype_2dstar17sqlite__changeset12SessionError13column__index(_try_err)));
      return notes;
    }
    const _bind$2 = [];
    const seen = _M0MPB3Map3MapGzbE(new _M0TPB9ArrayViewGUzbEE(_bind$2, 0, 0), undefined);
    const _bind$3 = self.tables;
    const _bind$4 = _bind$3.len;
    const _bind$5 = _bind$3.buf;
    let _tmp$2 = 0;
    while (true) {
      const ti = _tmp$2;
      if (ti < _bind$4) {
        const t = _bind$5[ti];
        const _bind$6 = _M0DTP214newtype_2dstar17sqlite__changeset8LintCode15EmptyTableGroup__;
        const _bind$7 = undefined;
        const _bind$8 = undefined;
        const _bind$9 = undefined;
        const base = new _M0TP214newtype_2dstar17sqlite__changeset11LintWarning(_bind$6, _bind$9, ti, _bind$7, _bind$8);
        const name = _M0FP214newtype_2dstar17sqlite__changeset10fold__name(t.raw_name);
        if (_M0MPB3Map8containsGzbE(seen, name)) {
          _M0MPC15array5Array4pushGRPC16string10StringViewE(notes, new _M0TP214newtype_2dstar17sqlite__changeset11LintWarning(_M0DTP214newtype_2dstar17sqlite__changeset8LintCode19DuplicateTableGroup__, _bind$9, ti, _bind$7, _bind$8));
        }
        _M0MPB3Map3setGzbE(seen, name, true);
        const _p$7 = t.raw_name;
        if (_p$7.length === 0) {
          _M0MPC15array5Array4pushGRPC16string10StringViewE(notes, new _M0TP214newtype_2dstar17sqlite__changeset11LintWarning(_M0DTP214newtype_2dstar17sqlite__changeset8LintCode14EmptyTableName__, _bind$9, ti, _bind$7, _bind$8));
        }
        const _bind$10 = t.raw_name;
        if (!_M0FP214newtype_2dstar17sqlite__changeset11valid__utf8(new _M0TPC15bytes9BytesView(_bind$10, 0, _bind$10.length))) {
          _M0MPC15array5Array4pushGRPC16string10StringViewE(notes, new _M0TP214newtype_2dstar17sqlite__changeset11LintWarning(_M0DTP214newtype_2dstar17sqlite__changeset8LintCode11NonUtf8Name__, _bind$9, ti, _bind$7, _bind$8));
        }
        const keys = _M0MP214newtype_2dstar17sqlite__changeset5Table11pk__columns(t);
        if (!_M0FP214newtype_2dstar17sqlite__changeset11dense__keys(t.pk, keys)) {
          _M0MPC15array5Array4pushGRPC16string10StringViewE(notes, new _M0TP214newtype_2dstar17sqlite__changeset11LintWarning(_M0DTP214newtype_2dstar17sqlite__changeset8LintCode19IrregularPrimaryKey__, _bind$9, ti, _bind$7, _bind$8));
        }
        const _p$8 = t.changes;
        if (_p$8.len === 0) {
          _M0MPC15array5Array4pushGRPC16string10StringViewE(notes, base);
        }
        const _bind$11 = t.changes;
        const _bind$12 = _bind$11.len;
        const _bind$13 = _bind$11.buf;
        let _tmp$3 = 0;
        while (true) {
          const ri = _tmp$3;
          if (ri < _bind$12) {
            const change = _bind$13[ri];
            const _bind$14 = change.op;
            switch (_bind$14.$tag) {
              case 2: {
                const _Update = _bind$14;
                const _new = _Update._1;
                const _bind$15 = keys.len;
                const _bind$16 = keys.buf;
                let _tmp$4 = 0;
                while (true) {
                  const _ = _tmp$4;
                  if (_ < _bind$15) {
                    const col = _bind$16[_];
                    if (col < 0 || col >= _new.len) {
                      $panic();
                    }
                    const _bind$17 = _new.buf[col];
                    let _tmp$5;
                    if (_bind$17.$tag === 0) {
                      _tmp$5 = true;
                    } else {
                      _tmp$5 = false;
                    }
                    if (!_tmp$5) {
                      _M0MPC15array5Array4pushGRPC16string10StringViewE(notes, new _M0TP214newtype_2dstar17sqlite__changeset11LintWarning(_M0DTP214newtype_2dstar17sqlite__changeset8LintCode14ExplicitNewKey__, _bind$9, ti, ri, col));
                    }
                    _tmp$4 = _ + 1 | 0;
                    continue;
                  } else {
                    break;
                  }
                }
                break;
              }
              case 4: {
                const _PatchUpdate = _bind$14;
                const _row = _PatchUpdate._0;
                let provided = false;
                const _bind$17 = _row.len;
                const _bind$18 = _row.buf;
                let _tmp$5 = 0;
                while (true) {
                  const i = _tmp$5;
                  if (i < _bind$17) {
                    const cell = _bind$18[i];
                    let _tmp$6;
                    if (!_M0MP214newtype_2dstar17sqlite__changeset5Table6is__pk(t, i)) {
                      let _tmp$7;
                      if (cell.$tag === 0) {
                        _tmp$7 = true;
                      } else {
                        _tmp$7 = false;
                      }
                      _tmp$6 = !_tmp$7;
                    } else {
                      _tmp$6 = false;
                    }
                    if (_tmp$6) {
                      provided = true;
                      break;
                    }
                    _tmp$5 = i + 1 | 0;
                    continue;
                  } else {
                    break;
                  }
                }
                if (!provided) {
                  _M0MPC15array5Array4pushGRPC16string10StringViewE(notes, new _M0TP214newtype_2dstar17sqlite__changeset11LintWarning(_M0DTP214newtype_2dstar17sqlite__changeset8LintCode18KeyOnlyPatchUpdate__, _bind$9, ti, ri, _bind$8));
                }
                break;
              }
            }
            _tmp$3 = ri + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        _tmp$2 = ti + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return notes;
  }
  function _M0FP214newtype_2dstar17sqlite__changeset17append__key__cell(out, cell) {
    let data;
    _L: {
      switch (cell.$tag) {
        case 2: {
          const _Integer = cell;
          const _x = _Integer._0;
          _M0MPC16buffer6Buffer11write__byte(out, 1);
          _M0MPC16buffer6Buffer16write__int64__be(out, _x);
          return;
        }
        case 3: {
          const _RealBits = cell;
          const _bits = _RealBits._0;
          const x = $i64_reinterpret_f64(_bits);
          if (x >= -9.2233720368547758e+018 && x < 9.2233720368547758e+018) {
            const integral = $i64_trunc_f64(x);
            if ($f64_convert_i64(BigInt.asIntN(64, integral)) === x) {
              _M0MPC16buffer6Buffer11write__byte(out, 1);
              _M0MPC16buffer6Buffer16write__int64__be(out, integral);
              return undefined;
            }
          }
          _M0MPC16buffer6Buffer11write__byte(out, 2);
          _M0MPC16buffer6Buffer17write__uint64__be(out, _bits);
          return;
        }
        case 4: {
          const _Text = cell;
          const _data = _Text._0;
          data = _data;
          break _L;
        }
        case 5: {
          const _Blob = cell;
          const _data$2 = _Blob._0;
          data = _data$2;
          break _L;
        }
        case 1: {
          _M0MPC16buffer6Buffer11write__byte(out, 5);
          return;
        }
        default: {
          _M0MPC16buffer6Buffer11write__byte(out, 0);
          return;
        }
      }
    }
    let _tmp;
    if (cell.$tag === 4) {
      _tmp = 3;
    } else {
      _tmp = 4;
    }
    _M0MPC16buffer6Buffer11write__byte(out, _tmp);
    _M0MPC16buffer6Buffer13write__leb128GjE(out, data.end - data.start | 0);
    _M0MPC16buffer6Buffer16write__bytesview(out, data);
  }
  function _M0FP214newtype_2dstar17sqlite__changeset19first__pk__mismatch(a, b) {
    const _p$3 = a.length;
    const _p$4 = b.length;
    const n = _p$3 < _p$4 ? _p$3 : _p$4;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < n) {
        if ((i >>> 0 < a.length ? a[i] : $oob()) !== (i >>> 0 < b.length ? b[i] : $oob())) {
          return i;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return a.length === b.length ? undefined : n;
  }
  function _M0FP214newtype_2dstar17sqlite__changeset19key__change__column(op, columns) {
    if (op.$tag === 2) {
      const _Update = op;
      const _old = _Update._0;
      const _new = _Update._1;
      let first = undefined;
      const _bind$2 = columns.len;
      const _bind$3 = columns.buf;
      let _tmp = 0;
      while (true) {
        const _ = _tmp;
        if (_ < _bind$2) {
          const col = _bind$3[_];
          if (col < 0 || col >= _new.len) {
            $panic();
          }
          if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(_new.buf[col], _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__)) {
            if (col < 0 || col >= _old.len) {
              $panic();
            }
            const _tmp$2 = _old.buf[col];
            if (col < 0 || col >= _new.len) {
              $panic();
            }
            if (_M0MP214newtype_2dstar17sqlite__changeset4Cell16compare__storage(_tmp$2, _new.buf[col]) !== 0) {
              return col;
            }
            const _bind$4 = first;
            if (_bind$4 === undefined) {
              first = col;
            }
          }
          _tmp = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      return first;
    } else {
      return undefined;
    }
  }
  function _M0FP214newtype_2dstar17sqlite__changeset8row__key(table, change, columns) {
    const out = _M0MPC16buffer6Buffer14Buffer_2einner(9);
    let row;
    _L: {
      _L$2: {
        const _bind$2 = change.op;
        switch (_bind$2.$tag) {
          case 3: {
            const _PatchDelete = _bind$2;
            const _key = _PatchDelete._0;
            const _bind$3 = _key.len;
            const _bind$4 = _key.buf;
            let _tmp = 0;
            while (true) {
              const _ = _tmp;
              if (_ < _bind$3) {
                const cell = _bind$4[_];
                _M0FP214newtype_2dstar17sqlite__changeset17append__key__cell(out, cell);
                _tmp = _ + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            break;
          }
          case 0: {
            const _Insert = _bind$2;
            const _row = _Insert._0;
            row = _row;
            break _L$2;
          }
          case 1: {
            const _Delete = _bind$2;
            const _row$2 = _Delete._0;
            row = _row$2;
            break _L$2;
          }
          case 4: {
            const _PatchUpdate = _bind$2;
            const _row$3 = _PatchUpdate._0;
            row = _row$3;
            break _L$2;
          }
          default: {
            const _Update = _bind$2;
            const _row$4 = _Update._0;
            row = _row$4;
            break _L$2;
          }
        }
        break _L;
      }
      let keys;
      if (columns === undefined) {
        keys = _M0MP214newtype_2dstar17sqlite__changeset5Table11pk__columns(table);
      } else {
        const _Some = columns;
        keys = _Some;
      }
      const _bind$2 = keys.len;
      const _bind$3 = keys.buf;
      let _tmp = 0;
      while (true) {
        const _ = _tmp;
        if (_ < _bind$2) {
          const col = _bind$3[_];
          if (col < 0 || col >= row.len) {
            $panic();
          }
          _M0FP214newtype_2dstar17sqlite__changeset17append__key__cell(out, row.buf[col]);
          _tmp = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
    }
    return _M0MPC16buffer6Buffer9to__bytes(out);
  }
  function _M0FP214newtype_2dstar17sqlite__changeset9next__key(table, change, columns) {
    const _bind$2 = change.op;
    if (_bind$2.$tag === 2) {
      const _Update = _bind$2;
      const _old = _Update._0;
      const _new = _Update._1;
      const out = _M0MPC16buffer6Buffer14Buffer_2einner(9);
      let keys;
      if (columns === undefined) {
        keys = _M0MP214newtype_2dstar17sqlite__changeset5Table11pk__columns(table);
      } else {
        const _Some = columns;
        keys = _Some;
      }
      const _bind$3 = keys.len;
      const _bind$4 = keys.buf;
      let _tmp = 0;
      while (true) {
        const _ = _tmp;
        if (_ < _bind$3) {
          const col = _bind$4[_];
          if (col < 0 || col >= _new.len) {
            $panic();
          }
          const _bind$5 = _new.buf[col];
          let _tmp$2;
          if (_bind$5.$tag === 0) {
            if (col < 0 || col >= _old.len) {
              $panic();
            }
            _tmp$2 = _old.buf[col];
          } else {
            if (col < 0 || col >= _new.len) {
              $panic();
            }
            _tmp$2 = _new.buf[col];
          }
          _M0FP214newtype_2dstar17sqlite__changeset17append__key__cell(out, _tmp$2);
          _tmp = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      return _M0MPC16buffer6Buffer9to__bytes(out);
    } else {
      return _M0FP214newtype_2dstar17sqlite__changeset8row__key(table, change, columns);
    }
  }
  function _M0IP214newtype_2dstar17sqlite__changeset9ErrorCodePB4Show6output(self, logger) {
    logger.method_table.method_0(logger.self, _M0FPC15debug10to__stringGRP214newtype_2dstar17sqlite__changeset9ErrorCodeE(self));
  }
  function _M0MP214newtype_2dstar17sqlite__changeset12SessionError6offset(self) {
    const _SessionError = self;
    return _SessionError._1;
  }
  function _M0MP214newtype_2dstar17sqlite__changeset12SessionError14stream__offset(self) {
    const _SessionError = self;
    return _SessionError._5;
  }
  function _M0IP214newtype_2dstar17sqlite__changeset12SessionErrorPB4Show6output(self, logger) {
    logger.method_table.method_0(logger.self, _M0IP016_24default__implPB4Show10to__stringGRP214newtype_2dstar17sqlite__changeset9ErrorCodeE(_M0MP214newtype_2dstar17sqlite__changeset12SessionError4code(self)));
    const _bind$2 = _M0MP214newtype_2dstar17sqlite__changeset12SessionError14stream__offset(self);
    if (_bind$2 === undefined) {
      const _bind$3 = _M0MP214newtype_2dstar17sqlite__changeset12SessionError6offset(self);
      if (_bind$3 === undefined) {
      } else {
        const _Some = _bind$3;
        const _n = _Some;
        const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
        const _p$3 = " at byte ";
        _string_builder.val = `${_string_builder.val}${_p$3}`;
        _M0MPB13StringBuilder13write__objectGiE(_string_builder, _n);
        logger.method_table.method_0(logger.self, _string_builder.val);
      }
    } else {
      const _Some = _bind$2;
      const _n = _Some;
      const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
      const _p$3 = " at byte ";
      _string_builder.val = `${_string_builder.val}${_p$3}`;
      _M0MPB13StringBuilder13write__objectGlE(_string_builder, _n);
      logger.method_table.method_0(logger.self, _string_builder.val);
    }
    const _bind$3 = _M0MP214newtype_2dstar17sqlite__changeset12SessionError12table__index(self);
    if (_bind$3 === undefined) {
    } else {
      const _Some = _bind$3;
      const _n = _Some;
      const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
      const _p$3 = " table[";
      _string_builder.val = `${_string_builder.val}${_p$3}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, _n);
      const _p$4 = "]";
      _string_builder.val = `${_string_builder.val}${_p$4}`;
      logger.method_table.method_0(logger.self, _string_builder.val);
    }
    const _bind$4 = _M0MP214newtype_2dstar17sqlite__changeset12SessionError13change__index(self);
    if (_bind$4 === undefined) {
    } else {
      const _Some = _bind$4;
      const _n = _Some;
      const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
      const _p$3 = " change[";
      _string_builder.val = `${_string_builder.val}${_p$3}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, _n);
      const _p$4 = "]";
      _string_builder.val = `${_string_builder.val}${_p$4}`;
      logger.method_table.method_0(logger.self, _string_builder.val);
    }
    const _bind$5 = _M0MP214newtype_2dstar17sqlite__changeset12SessionError13column__index(self);
    if (_bind$5 === undefined) {
      return;
    } else {
      const _Some = _bind$5;
      const _n = _Some;
      const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
      const _p$3 = " column[";
      _string_builder.val = `${_string_builder.val}${_p$3}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder, _n);
      const _p$4 = "]";
      _string_builder.val = `${_string_builder.val}${_p$4}`;
      logger.method_table.method_0(logger.self, _string_builder.val);
      return;
    }
  }
  function _M0FP214newtype_2dstar17sqlite__changeset13write__length(buf, n) {
    let shift = Math.imul(_M0FP214newtype_2dstar17sqlite__changeset12varint__size(n) - 1 | 0, 7) | 0;
    while (true) {
      if (shift > 0) {
        _M0MPC16buffer6Buffer11write__byte(buf, (n >> shift | 128) & 255);
        shift = shift - 7 | 0;
        continue;
      } else {
        break;
      }
    }
    _M0MPC16buffer6Buffer11write__byte(buf, n & 127 & 255);
  }
  function _M0FP214newtype_2dstar17sqlite__changeset13write__record(buf, row) {
    const _bind$2 = row.len;
    const _bind$3 = row.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const cell = _bind$3[_];
        let bytes;
        _L: {
          _L$2: {
            switch (cell.$tag) {
              case 0: {
                _M0MPC16buffer6Buffer11write__byte(buf, 0);
                break;
              }
              case 1: {
                _M0MPC16buffer6Buffer11write__byte(buf, 5);
                break;
              }
              case 2: {
                const _Integer = cell;
                const _x = _Integer._0;
                _M0MPC16buffer6Buffer11write__byte(buf, 1);
                _M0MPC16buffer6Buffer16write__int64__be(buf, _x);
                break;
              }
              case 3: {
                const _RealBits = cell;
                const _bits = _RealBits._0;
                _M0MPC16buffer6Buffer11write__byte(buf, 2);
                _M0MPC16buffer6Buffer17write__uint64__be(buf, _bits);
                break;
              }
              case 4: {
                const _Text = cell;
                const _bytes = _Text._0;
                bytes = _bytes;
                break _L$2;
              }
              default: {
                const _Blob = cell;
                const _bytes$2 = _Blob._0;
                bytes = _bytes$2;
                break _L$2;
              }
            }
            break _L;
          }
          let _tmp$2;
          if (cell.$tag === 4) {
            _tmp$2 = 3;
          } else {
            _tmp$2 = 4;
          }
          _M0MPC16buffer6Buffer11write__byte(buf, _tmp$2);
          _M0FP214newtype_2dstar17sqlite__changeset13write__length(buf, bytes.end - bytes.start | 0);
          _M0MPC16buffer6Buffer16write__bytesview(buf, bytes);
        }
        _tmp = _ + 1 | 0;
        continue;
      } else {
        return;
      }
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset5Batch6encode(self) {
    const _bind$2 = _M0FP214newtype_2dstar17sqlite__changeset15validate__batch(self, _M0MP214newtype_2dstar17sqlite__changeset6Limits9unlimited());
    let _bind$3;
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _bind$3 = _ok._0;
    } else {
      return _bind$2;
    }
    const _size = _bind$3._0;
    const buf = _M0MPC16buffer6Buffer14Buffer_2einner(_size);
    const _bind$4 = self.tables;
    const _bind$5 = _bind$4.len;
    const _bind$6 = _bind$4.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$5) {
        const table = _bind$6[_];
        _M0MPC16buffer6Buffer11write__byte(buf, _M0IP214newtype_2dstar17sqlite__changeset6FormatPB2Eq5equal(self.format, 0) ? 84 : 80);
        _M0FP214newtype_2dstar17sqlite__changeset13write__length(buf, table.pk.length);
        const _bind$7 = table.pk;
        _M0MPC16buffer6Buffer16write__bytesview(buf, new _M0TPC15bytes9BytesView(_bind$7, 0, _bind$7.length));
        const _bind$8 = table.raw_name;
        _M0MPC16buffer6Buffer16write__bytesview(buf, new _M0TPC15bytes9BytesView(_bind$8, 0, _bind$8.length));
        _M0MPC16buffer6Buffer11write__byte(buf, 0);
        const _bind$9 = table.changes;
        const _bind$10 = _bind$9.len;
        const _bind$11 = _bind$9.buf;
        let _tmp$2 = 0;
        while (true) {
          const _$2 = _tmp$2;
          if (_$2 < _bind$10) {
            const change = _bind$11[_$2];
            const _bind$12 = change.op;
            let opcode;
            switch (_bind$12.$tag) {
              case 0: {
                opcode = 18;
                break;
              }
              case 1: {
                opcode = 9;
                break;
              }
              case 3: {
                opcode = 9;
                break;
              }
              case 2: {
                opcode = 23;
                break;
              }
              default: {
                opcode = 23;
              }
            }
            _M0MPC16buffer6Buffer11write__byte(buf, opcode);
            _M0MPC16buffer6Buffer11write__byte(buf, change.indirect ? 1 : 0);
            let row;
            _L: {
              _L$2: {
                const _bind$13 = change.op;
                switch (_bind$13.$tag) {
                  case 0: {
                    const _Insert = _bind$13;
                    const _row = _Insert._0;
                    row = _row;
                    break _L$2;
                  }
                  case 1: {
                    const _Delete = _bind$13;
                    const _row$2 = _Delete._0;
                    row = _row$2;
                    break _L$2;
                  }
                  case 3: {
                    const _PatchDelete = _bind$13;
                    const _row$3 = _PatchDelete._0;
                    row = _row$3;
                    break _L$2;
                  }
                  case 4: {
                    const _PatchUpdate = _bind$13;
                    const _row$4 = _PatchUpdate._0;
                    row = _row$4;
                    break _L$2;
                  }
                  default: {
                    const _Update = _bind$13;
                    const _old = _Update._0;
                    const _new = _Update._1;
                    _M0FP214newtype_2dstar17sqlite__changeset13write__record(buf, _old);
                    _M0FP214newtype_2dstar17sqlite__changeset13write__record(buf, _new);
                  }
                }
                break _L;
              }
              _M0FP214newtype_2dstar17sqlite__changeset13write__record(buf, row);
            }
            _tmp$2 = _$2 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPC16result6ResultGzRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(_M0MPC16buffer6Buffer9to__bytes(buf));
  }
  function _M0FP214newtype_2dstar17sqlite__changeset15decode__counted(input, format, mode, limits) {
    const reader = _M0MP214newtype_2dstar17sqlite__changeset6Reader11new_2einner(format, mode, limits, false);
    const tables = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableE([], 0);
    const notes = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset11LintWarningE([], 0);
    const _bind$2 = _M0MP214newtype_2dstar17sqlite__changeset6Reader4feed(reader, input, notes, (event) => {
      switch (event.$tag) {
        case 0: {
          const _TableHeader = event;
          const _table = _TableHeader._1;
          _M0MPC15array5Array4pushGRPC16string10StringViewE(tables, _table);
          break;
        }
        case 1: {
          const _Row = event;
          const _change = _Row._0;
          const _bind$3 = tables.len - 1 | 0;
          if (_bind$3 < 0 || _bind$3 >= tables.len) {
            $panic();
          }
          _M0MPC15array5Array4pushGRPC16string10StringViewE(tables.buf[_bind$3].changes, _change);
          break;
        }
      }
      return true;
    });
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _ok._0;
    } else {
      return _bind$2;
    }
    const _bind$3 = _M0MP214newtype_2dstar17sqlite__changeset6Reader10end__input(reader);
    if (_bind$3.$tag === 1) {
      const _ok = _bind$3;
      _ok._0;
    } else {
      return _bind$3;
    }
    return new _M0DTPC16result6ResultGURP214newtype_2dstar17sqlite__changeset5BatchiERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok({ _0: new _M0TP214newtype_2dstar17sqlite__changeset5Batch(_M0MPC16option6Option10unwrap__orGRP214newtype_2dstar17sqlite__changeset6FormatE(reader.format, 0), tables, notes), _1: reader.cells });
  }
  function _M0FP214newtype_2dstar17sqlite__changeset6decode(input, format, mode$46$opt, limits$46$opt) {
    let mode;
    if (mode$46$opt === undefined) {
      mode = 0;
    } else {
      const _Some = mode$46$opt;
      mode = _Some;
    }
    let limits;
    if (limits$46$opt === undefined) {
      limits = _M0MP214newtype_2dstar17sqlite__changeset6Limits7default();
    } else {
      const _Some = limits$46$opt;
      limits = _Some;
    }
    let _p$3;
    _L: {
      const _bind$2 = _M0FP214newtype_2dstar17sqlite__changeset15decode__counted(input, format, mode, limits);
      let _tmp;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _tmp = _ok._0;
      } else {
        const _err = _bind$2;
        _p$3 = _err._0;
        break _L;
      }
      return new _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(_tmp._0);
    }
    return new _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_p$3);
  }
  function _M0IP214newtype_2dstar17sqlite__changeset12ConflictKindPB4Show6output(self, logger) {
    logger.method_table.method_0(logger.self, _M0FPC15debug10to__stringGRP214newtype_2dstar17sqlite__changeset12ConflictKindE(self));
  }
  function _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport4note(self, kind, tables, rows, column) {
    const item = new _M0TP214newtype_2dstar17sqlite__changeset8Conflict(kind, tables._0, tables._1, _M0MPC16option6Option3mapGUiiEiE(rows, (pair) => pair._0), _M0MPC16option6Option3mapGUiiEiE(rows, (pair) => pair._1), column);
    _L: {
      switch (kind) {
        case 12: {
          break _L;
        }
        case 11: {
          break _L;
        }
        case 13: {
          break _L;
        }
        case 10: {
          break _L;
        }
        default: {
          _M0MPC15array5Array4pushGRPC16string10StringViewE(self.conflicts, item);
          return;
        }
      }
    }
    _M0MPC15array5Array4pushGRPC16string10StringViewE(self.resolved, item);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport15check__baseline(self, tables, rows, columns, left, right) {
    let a;
    let b;
    let compact;
    _L: {
      _L$2: {
        let a$2;
        let b$2;
        _L$3: {
          const _bind$2 = _M0MPC16option6Option10unwrap__orGRPC16string10StringViewE(left.replacement, left.change.op);
          const _bind$3 = _M0MPC16option6Option10unwrap__orGRPC16string10StringViewE(right.replacement, right.change.op);
          switch (_bind$2.$tag) {
            case 2: {
              const _Update = _bind$2;
              const _a = _Update._0;
              switch (_bind$3.$tag) {
                case 2: {
                  const _Update$2 = _bind$3;
                  const _b = _Update$2._0;
                  a$2 = _a;
                  b$2 = _b;
                  break _L$3;
                }
                case 1: {
                  const _Delete = _bind$3;
                  const _b$2 = _Delete._0;
                  a$2 = _a;
                  b$2 = _b$2;
                  break _L$3;
                }
                default: {
                  break _L$2;
                }
              }
            }
            case 1: {
              const _Delete$2 = _bind$2;
              const _a$2 = _Delete$2._0;
              switch (_bind$3.$tag) {
                case 2: {
                  const _Update$3 = _bind$3;
                  const _b$3 = _Update$3._0;
                  a$2 = _a$2;
                  b$2 = _b$3;
                  break _L$3;
                }
                case 1: {
                  const _Delete$3 = _bind$3;
                  const _b$4 = _Delete$3._0;
                  a$2 = _a$2;
                  b$2 = _b$4;
                  break _L$3;
                }
                default: {
                  break _L$2;
                }
              }
            }
            case 3: {
              const _PatchDelete = _bind$2;
              const _a$3 = _PatchDelete._0;
              if (_bind$3.$tag === 3) {
                const _PatchDelete$2 = _bind$3;
                const _b$5 = _PatchDelete$2._0;
                a = _a$3;
                b = _b$5;
                compact = true;
                break _L;
              } else {
                break _L$2;
              }
            }
            default: {
              break _L$2;
            }
          }
        }
        a = a$2;
        b = b$2;
        compact = false;
        break _L;
      }
      return true;
    }
    let compatible = true;
    const _bind$2 = a.len;
    const _bind$3 = a.buf;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < _bind$2) {
        const cell = _bind$3[i];
        let _tmp$2;
        if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(cell, _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__)) {
          let _tmp$3;
          if (i < 0 || i >= b.len) {
            $panic();
          }
          if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(b.buf[i], _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__)) {
            if (i < 0 || i >= b.len) {
              $panic();
            }
            _tmp$3 = _M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(cell, b.buf[i]);
          } else {
            _tmp$3 = false;
          }
          _tmp$2 = _tmp$3;
        } else {
          _tmp$2 = false;
        }
        if (_tmp$2) {
          let _tmp$3;
          if (compact) {
            if (i < 0 || i >= columns.len) {
              $panic();
            }
            _tmp$3 = columns.buf[i];
          } else {
            _tmp$3 = i;
          }
          _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport4note(self, 5, tables, rows, _tmp$3);
          compatible = false;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return compatible;
  }
  function _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport13merge__writes(self, tables, rows, pk, lhs, rhs, patch, policy) {
    let left = false;
    let right = false;
    let overlap = false;
    let k = 0;
    const _bind$2 = pk.length;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < _bind$2) {
        const flag = pk[i];
        _L: {
          let missing = _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__;
          if (flag !== 0) {
            if (patch === undefined) {
            } else {
              const _Some = patch;
              const _pair = _Some;
              _L$2: {
                _L$3: {
                  _L$4: {
                    _L$5: {
                      const _x = _pair._0;
                      if (_x === undefined) {
                        const _x$2 = _pair._1;
                        if (_x$2 === undefined) {
                          break _L$3;
                        } else {
                          break _L$5;
                        }
                      } else {
                        const _Some$2 = _x;
                        const _x$2 = _Some$2;
                        if (_x$2.$tag === 3) {
                          const _PatchDelete = _x$2;
                          const _keys = _PatchDelete._0;
                          const _x$3 = _pair._1;
                          if (_x$3 === undefined) {
                            break _L$3;
                          } else {
                            const _bind$3 = k;
                            if (_bind$3 < 0 || _bind$3 >= _keys.len) {
                              $panic();
                            }
                            missing = _keys.buf[_bind$3];
                            k = k + 1 | 0;
                          }
                        } else {
                          const _x$3 = _pair._1;
                          if (_x$3 === undefined) {
                            break _L$3;
                          } else {
                            break _L$5;
                          }
                        }
                      }
                      break _L$4;
                    }
                    if (i < 0 || i >= rhs.len) {
                      $panic();
                    }
                    const _bind$3 = rhs.buf[i];
                    if (i < 0 || i >= lhs.len) {
                      $panic();
                    }
                    lhs.buf[i] = _bind$3;
                    break _L;
                  }
                  break _L$2;
                }
                break _L;
              }
            }
          }
          if (i < 0 || i >= lhs.len) {
            $panic();
          }
          if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(lhs.buf[i], missing)) {
            left = true;
          }
          if (i < 0 || i >= rhs.len) {
            $panic();
          }
          if (_M0IP214newtype_2dstar17sqlite__changeset4CellPB2Eq5equal(rhs.buf[i], missing)) {
            break _L;
          }
          right = true;
          if (i < 0 || i >= lhs.len) {
            $panic();
          }
          if (_M0IP214newtype_2dstar17sqlite__changeset4CellPB2Eq5equal(lhs.buf[i], missing)) {
            if (i < 0 || i >= rhs.len) {
              $panic();
            }
            const _bind$3 = rhs.buf[i];
            if (i < 0 || i >= lhs.len) {
              $panic();
            }
            lhs.buf[i] = _bind$3;
            break _L;
          }
          overlap = true;
          if (i < 0 || i >= lhs.len) {
            $panic();
          }
          const _tmp$2 = lhs.buf[i];
          if (i < 0 || i >= rhs.len) {
            $panic();
          }
          if (_M0IP214newtype_2dstar17sqlite__changeset4CellPB2Eq5equal(_tmp$2, rhs.buf[i])) {
            _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport4note(self, 13, tables, rows, i);
          } else {
            _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport4note(self, 3, tables, rows, i);
            if (_M0IP214newtype_2dstar17sqlite__changeset14ConflictPolicyPB2Eq5equal(policy, 2)) {
              if (i < 0 || i >= rhs.len) {
                $panic();
              }
              const _bind$3 = rhs.buf[i];
              if (i < 0 || i >= lhs.len) {
                $panic();
              }
              lhs.buf[i] = _bind$3;
            }
          }
          break _L;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    if (left && (right && !overlap)) {
      _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport4note(self, 10, tables, rows, undefined);
      return;
    } else {
      return;
    }
  }
  function _M0FP214newtype_2dstar17sqlite__changeset15fill__undefined(row, fallback) {
    const _bind$2 = row.len;
    const _bind$3 = row.buf;
    let _tmp = 0;
    while (true) {
      const col = _tmp;
      if (col < _bind$2) {
        const cell = _bind$3[col];
        if (cell.$tag === 0) {
          if (col < 0 || col >= fallback.len) {
            $panic();
          }
          const _bind$4 = fallback.buf[col];
          if (col < 0 || col >= row.len) {
            $panic();
          }
          row.buf[col] = _bind$4;
        }
        _tmp = col + 1 | 0;
        continue;
      } else {
        return;
      }
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport10merge__row(self, tables, rows, table, left, right, policy) {
    if (!_M0MP214newtype_2dstar17sqlite__changeset14ConflictReport15check__baseline(self, tables, rows, table.columns, left, right)) {
      return undefined;
    }
    const lhs = left.change;
    const rhs = right.change;
    const indirect = lhs.indirect && rhs.indirect;
    const winner = _M0IP214newtype_2dstar17sqlite__changeset14ConflictPolicyPB2Eq5equal(policy, 2) ? right : left;
    const _bind$2 = left.replacement;
    const _bind$3 = right.replacement;
    const deletion = _bind$2 === undefined ? _bind$3 : _bind$3 === undefined ? _bind$2 : winner.replacement;
    let conflict;
    _L: {
      _L$2: {
        _L$3: {
          _L$4: {
            _L$5: {
              _L$6: {
                _L$7: {
                  _L$8: {
                    _L$9: {
                      _L$10: {
                        _L$11: {
                          _L$12: {
                            _L$13: {
                              _L$14: {
                                _L$15: {
                                  _L$16: {
                                    const _bind$4 = lhs.op;
                                    const _bind$5 = rhs.op;
                                    switch (_bind$4.$tag) {
                                      case 0: {
                                        const _Insert = _bind$4;
                                        const _a = _Insert._0;
                                        switch (_bind$5.$tag) {
                                          case 0: {
                                            const _Insert$2 = _bind$5;
                                            const _b = _Insert$2._0;
                                            if (_M0IPC15array5ArrayPB2Eq5equalGRP214newtype_2dstar17sqlite__changeset4CellE(_a, _b)) {
                                              _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport4note(self, 12, tables, rows, undefined);
                                              return { _0: new _M0TP214newtype_2dstar17sqlite__changeset6Change(indirect, lhs.op), _1: undefined };
                                            } else {
                                              conflict = 0;
                                            }
                                            break;
                                          }
                                          case 2: {
                                            break _L$14;
                                          }
                                          case 4: {
                                            break _L$14;
                                          }
                                          case 1: {
                                            break _L$10;
                                          }
                                          default: {
                                            break _L$10;
                                          }
                                        }
                                        break;
                                      }
                                      case 1: {
                                        switch (_bind$5.$tag) {
                                          case 1: {
                                            break _L$16;
                                          }
                                          case 0: {
                                            break _L$8;
                                          }
                                          case 2: {
                                            break _L$6;
                                          }
                                          default: {
                                            break _L$2;
                                          }
                                        }
                                      }
                                      case 3: {
                                        switch (_bind$5.$tag) {
                                          case 3: {
                                            break _L$16;
                                          }
                                          case 0: {
                                            break _L$8;
                                          }
                                          case 4: {
                                            break _L$6;
                                          }
                                          default: {
                                            break _L$2;
                                          }
                                        }
                                      }
                                      case 2: {
                                        const _Update = _bind$4;
                                        const _a$2 = _Update._0;
                                        const _x = _Update._1;
                                        switch (_bind$5.$tag) {
                                          case 2: {
                                            const _Update$2 = _bind$5;
                                            const _b$2 = _Update$2._0;
                                            const _y = _Update$2._1;
                                            _M0FP214newtype_2dstar17sqlite__changeset15fill__undefined(_a$2, _b$2);
                                            _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport13merge__writes(self, tables, rows, table.pk, _x, _y, undefined, policy);
                                            if (deletion === undefined) {
                                            } else {
                                              const _Some = deletion;
                                              const _x$2 = _Some;
                                              if (_x$2.$tag === 1) {
                                                const _Delete = _x$2;
                                                const _before = _Delete._0;
                                                const _bind$6 = table.columns;
                                                const _bind$7 = _bind$6.len;
                                                const _bind$8 = _bind$6.buf;
                                                let _tmp = 0;
                                                while (true) {
                                                  const _ = _tmp;
                                                  if (_ < _bind$7) {
                                                    const col = _bind$8[_];
                                                    if (col < 0 || col >= _x.len) {
                                                      $panic();
                                                    }
                                                    const _tmp$2 = _x.buf[col];
                                                    if (col < 0 || col >= _before.len) {
                                                      $panic();
                                                    }
                                                    if (_M0IP214newtype_2dstar17sqlite__changeset4CellPB2Eq5equal(_tmp$2, _before.buf[col])) {
                                                      const _bind$9 = _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__;
                                                      if (col < 0 || col >= _x.len) {
                                                        $panic();
                                                      }
                                                      _x.buf[col] = _bind$9;
                                                    }
                                                    _tmp = _ + 1 | 0;
                                                    continue;
                                                  } else {
                                                    break;
                                                  }
                                                }
                                                const _p$3 = table.columns;
                                                let _tmp$2;
                                                let _p$4;
                                                _L$17: {
                                                  _L$18: {
                                                    const _p$5 = _p$3.len;
                                                    const _p$6 = _p$3.buf;
                                                    let _tmp$3 = 0;
                                                    while (true) {
                                                      const _p$7 = _tmp$3;
                                                      if (_p$7 < _p$5) {
                                                        const _p$8 = _p$6[_p$7];
                                                        if (_p$8 < 0 || _p$8 >= _x.len) {
                                                          $panic();
                                                        }
                                                        if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(_x.buf[_p$8], _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__)) {
                                                          _p$4 = true;
                                                          break _L$18;
                                                        }
                                                        _tmp$3 = _p$7 + 1 | 0;
                                                        continue;
                                                      } else {
                                                        break;
                                                      }
                                                    }
                                                    _tmp$2 = false;
                                                    break _L$17;
                                                  }
                                                  _tmp$2 = _p$4;
                                                }
                                                if (!_tmp$2) {
                                                  let _tmp$3;
                                                  let _p$5;
                                                  _L$18: {
                                                    _L$19: {
                                                      const _p$6 = _x.len;
                                                      const _p$7 = _x.buf;
                                                      let _tmp$4 = 0;
                                                      while (true) {
                                                        const _p$8 = _tmp$4;
                                                        if (_p$8 < _p$6) {
                                                          const _p$9 = _p$7[_p$8];
                                                          if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(_p$9, _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__)) {
                                                            _p$5 = true;
                                                            break _L$19;
                                                          }
                                                          _tmp$4 = _p$8 + 1 | 0;
                                                          continue;
                                                        } else {
                                                          break;
                                                        }
                                                      }
                                                      _tmp$3 = false;
                                                      break _L$18;
                                                    }
                                                    _tmp$3 = _p$5;
                                                  }
                                                  if (!_tmp$3) {
                                                    return undefined;
                                                  }
                                                  return { _0: new _M0TP214newtype_2dstar17sqlite__changeset6Change(indirect, lhs.op), _1: undefined };
                                                }
                                              }
                                            }
                                            return { _0: new _M0TP214newtype_2dstar17sqlite__changeset6Change(indirect, lhs.op), _1: deletion };
                                          }
                                          case 0: {
                                            break _L$12;
                                          }
                                          case 1: {
                                            break _L$4;
                                          }
                                          default: {
                                            break _L$2;
                                          }
                                        }
                                      }
                                      default: {
                                        const _PatchUpdate = _bind$4;
                                        const _x$2 = _PatchUpdate._0;
                                        switch (_bind$5.$tag) {
                                          case 4: {
                                            const _PatchUpdate$2 = _bind$5;
                                            const _y$2 = _PatchUpdate$2._0;
                                            _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport13merge__writes(self, tables, rows, table.pk, _x$2, _y$2, { _0: left.replacement, _1: right.replacement }, policy);
                                            return { _0: new _M0TP214newtype_2dstar17sqlite__changeset6Change(indirect, lhs.op), _1: deletion };
                                          }
                                          case 0: {
                                            break _L$12;
                                          }
                                          case 3: {
                                            break _L$4;
                                          }
                                          default: {
                                            break _L$2;
                                          }
                                        }
                                      }
                                    }
                                    break _L$15;
                                  }
                                  _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport4note(self, 11, tables, rows, undefined);
                                  return { _0: new _M0TP214newtype_2dstar17sqlite__changeset6Change(indirect, lhs.op), _1: undefined };
                                }
                                break _L$13;
                              }
                              conflict = 6;
                            }
                            break _L$11;
                          }
                          conflict = 7;
                        }
                        break _L$9;
                      }
                      conflict = 8;
                    }
                    break _L$7;
                  }
                  conflict = 9;
                }
                break _L$5;
              }
              conflict = 2;
            }
            break _L$3;
          }
          conflict = 1;
        }
        break _L;
      }
      conflict = 5;
    }
    _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport4note(self, conflict, tables, rows, undefined);
    _L$2: {
      switch (conflict) {
        case 0: {
          break _L$2;
        }
        case 1: {
          break _L$2;
        }
        case 2: {
          break _L$2;
        }
        default: {
          return undefined;
        }
      }
    }
    return { _0: winner.change, _1: winner.replacement };
  }
  function _M0FP214newtype_2dstar17sqlite__changeset9key__move(source, change, entries, table, columns, policy) {
    const column = _M0FP214newtype_2dstar17sqlite__changeset19key__change__column(change.op, columns);
    const target = column === undefined ? source : _M0FP214newtype_2dstar17sqlite__changeset9next__key(table, change, columns);
    if (_M0IP214newtype_2dstar17sqlite__changeset14ConflictPolicyPB2Eq5equal(policy, 0)) {
      if (entries.$tag === 2) {
        const _BothBranches = entries;
        const _b = _BothBranches._1;
        let other;
        _L: {
          _L$2: {
            _L$3: {
              _L$4: {
                const _bind$2 = change.op;
                const _bind$3 = _b.row.change.op;
                switch (_bind$2.$tag) {
                  case 2: {
                    const _Update = _bind$2;
                    if (_bind$3.$tag === 1) {
                      break _L$4;
                    } else {
                      const _new = _Update._1;
                      if (_bind$3.$tag === 2) {
                        const _Update$2 = _bind$3;
                        const _old = _Update$2._0;
                        const _remote = _Update$2._1;
                        if (column === undefined) {
                          break _L$2;
                        } else {
                          let _tmp;
                          let _p$3;
                          _L$5: {
                            _L$6: {
                              const _p$4 = columns.len;
                              const _p$5 = columns.buf;
                              let _tmp$2 = 0;
                              while (true) {
                                const _p$6 = _tmp$2;
                                if (_p$6 < _p$4) {
                                  const _p$7 = _p$5[_p$6];
                                  let _tmp$3;
                                  if (_p$7 < 0 || _p$7 >= _remote.len) {
                                    $panic();
                                  }
                                  if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(_remote.buf[_p$7], _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__)) {
                                    if (_p$7 < 0 || _p$7 >= _new.len) {
                                      $panic();
                                    }
                                    const _tmp$4 = _new.buf[_p$7];
                                    if (_p$7 < 0 || _p$7 >= _remote.len) {
                                      $panic();
                                    }
                                    _tmp$3 = _M0MP214newtype_2dstar17sqlite__changeset4Cell16compare__storage(_tmp$4, _remote.buf[_p$7]) !== 0;
                                  } else {
                                    _tmp$3 = false;
                                  }
                                  if (_tmp$3) {
                                    _p$3 = true;
                                    break _L$6;
                                  }
                                  _tmp$2 = _p$6 + 1 | 0;
                                  continue;
                                } else {
                                  break;
                                }
                              }
                              _tmp = false;
                              break _L$5;
                            }
                            _tmp = _p$3;
                          }
                          if (_tmp) {
                            let writes;
                            let _p$4;
                            _L$6: {
                              _L$7: {
                                if (_remote.len === 0) {
                                  _p$4 = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset4CellE([], 0);
                                  break _L$7;
                                }
                                const _p$5 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(_remote.len);
                                const _p$6 = _remote.len;
                                const _p$7 = _remote.buf;
                                let _tmp$2 = 0;
                                while (true) {
                                  const _p$8 = _tmp$2;
                                  if (_p$8 < _p$6) {
                                    const _p$9 = _p$7[_p$8];
                                    let _p$10;
                                    if (_p$9.$tag === 0) {
                                      if (_p$8 < 0 || _p$8 >= _new.len) {
                                        $panic();
                                      }
                                      _p$10 = _new.buf[_p$8];
                                    } else {
                                      _p$10 = _p$9;
                                    }
                                    _p$5.buf[_p$8] = _p$10;
                                    _tmp$2 = _p$8 + 1 | 0;
                                    continue;
                                  } else {
                                    break;
                                  }
                                }
                                writes = _p$5;
                                break _L$6;
                              }
                              writes = _p$4;
                            }
                            const _bind$4 = _b.row.change;
                            other = new _M0TP214newtype_2dstar17sqlite__changeset6Change(_bind$4.indirect, new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Update(_old, writes));
                          } else {
                            break _L$2;
                          }
                        }
                      } else {
                        break _L$2;
                      }
                    }
                    break;
                  }
                  case 1: {
                    if (_bind$3.$tag === 2) {
                      break _L$4;
                    } else {
                      break _L$2;
                    }
                  }
                  default: {
                    break _L$2;
                  }
                }
                break _L$3;
              }
              other = _b.row.change;
            }
            break _L;
          }
          other = undefined;
        }
        if (other === undefined) {
        } else {
          const _Some = other;
          const _row = _Some;
          const alt = _M0FP214newtype_2dstar17sqlite__changeset9next__key(table, _row, columns);
          if (!$bytes_equal(alt, target)) {
            let col;
            const _bind$2 = _M0FP214newtype_2dstar17sqlite__changeset19key__change__column(_row.op, columns);
            if (column === undefined) {
              if (_bind$2 === undefined) {
                if (0 >= columns.len) {
                  $panic();
                }
                col = columns.buf[0];
              } else {
                const _Some$2 = _bind$2;
                const _i = _Some$2;
                col = _i;
              }
            } else {
              const _Some$2 = column;
              const _i = _Some$2;
              if (_bind$2 === undefined) {
                col = _i;
              } else {
                const _Some$3 = _bind$2;
                const _j = _Some$3;
                col = _i < _j ? _i : _j;
              }
            }
            return new _M0TP214newtype_2dstar17sqlite__changeset7KeyMove(source, target, col, alt);
          }
        }
      }
    }
    _L: {
      if (column === undefined) {
        break _L;
      } else {
        const _Some = column;
        const _i = _Some;
        if (!$bytes_equal(target, source)) {
          return new _M0TP214newtype_2dstar17sqlite__changeset7KeyMove(source, target, _i, undefined);
        } else {
          break _L;
        }
      }
    }
    return undefined;
  }
  function _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport13check__target(self, tables, owners, claim, blocker) {
    const source = _M0MPB3Map2atGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(owners, claim.source);
    const _bind$2 = _M0MPB3Map3getGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(owners, claim.target);
    let other;
    if (_bind$2 === undefined) {
      _M0MPB3Map3setGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(owners, claim.target, source);
      if (blocker === undefined) {
        return undefined;
      } else {
        const _Some = blocker;
        const _key = _Some;
        other = _M0MPB3Map2atGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(owners, _key);
      }
    } else {
      const _Some = _bind$2;
      other = _Some;
    }
    let rows;
    _L: {
      _L$2: {
        let l;
        let r;
        _L$3: {
          _L$4: {
            switch (source.$tag) {
              case 2: {
                const _BothBranches = source;
                const _l = _BothBranches._0;
                const _r = _BothBranches._1;
                switch (other.$tag) {
                  case 2: {
                    rows = { _0: _l.position, _1: _r.position };
                    break;
                  }
                  case 1: {
                    const _RemoteOnly = other;
                    const _r$2 = _RemoteOnly._0;
                    l = _l;
                    r = _r$2;
                    break _L$4;
                  }
                  default: {
                    const _LocalOnly = other;
                    const _l$2 = _LocalOnly._0;
                    l = _l$2;
                    r = _r;
                    break _L$4;
                  }
                }
                break;
              }
              case 0: {
                const _LocalOnly$2 = source;
                const _l$3 = _LocalOnly$2._0;
                switch (other.$tag) {
                  case 1: {
                    const _RemoteOnly$2 = other;
                    const _r$3 = _RemoteOnly$2._0;
                    l = _l$3;
                    r = _r$3;
                    break _L$4;
                  }
                  case 2: {
                    const _BothBranches$2 = other;
                    const _r$4 = _BothBranches$2._1;
                    l = _l$3;
                    r = _r$4;
                    break _L$4;
                  }
                  default: {
                    break _L$2;
                  }
                }
              }
              default: {
                const _RemoteOnly$3 = source;
                const _r$5 = _RemoteOnly$3._0;
                switch (other.$tag) {
                  case 0: {
                    const _LocalOnly$3 = other;
                    const _l$4 = _LocalOnly$3._0;
                    l = _l$4;
                    r = _r$5;
                    break _L$4;
                  }
                  case 2: {
                    const _BothBranches$3 = other;
                    const _l$5 = _BothBranches$3._0;
                    l = _l$5;
                    r = _r$5;
                    break _L$4;
                  }
                  default: {
                    break _L$2;
                  }
                }
              }
            }
            break _L$3;
          }
          rows = { _0: l.position, _1: r.position };
        }
        break _L;
      }
      return undefined;
    }
    _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport4note(self, 5, tables, rows, claim.column);
  }
  function _M0FP214newtype_2dstar17sqlite__changeset14append__change(changes, change, replacement, copy_rows) {
    const indirect = change.indirect;
    _L: {
      const _bind$2 = change.op;
      if (replacement === undefined) {
        break _L;
      } else {
        const _Some = replacement;
        const _x = _Some;
        switch (_x.$tag) {
          case 1: {
            const _Delete = _x;
            const _old = _Delete._0;
            if (_bind$2.$tag === 2) {
              const _Update = _bind$2;
              const _new = _Update._1;
              const row = _M0MPC15array5Array4copyGRP214newtype_2dstar17sqlite__changeset4CellE(_new);
              _M0FP214newtype_2dstar17sqlite__changeset15fill__undefined(row, _old);
              _M0MPC15array5Array4pushGRPC16string10StringViewE(changes, new _M0TP214newtype_2dstar17sqlite__changeset6Change(indirect, new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Delete(copy_rows ? _M0MPC15array5Array4copyGRP214newtype_2dstar17sqlite__changeset4CellE(_old) : _old)));
              _M0MPC15array5Array4pushGRPC16string10StringViewE(changes, new _M0TP214newtype_2dstar17sqlite__changeset6Change(indirect, new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Insert(row)));
              return;
            } else {
              break _L;
            }
          }
          case 3: {
            const _PatchDelete = _x;
            const _keys = _PatchDelete._0;
            if (_bind$2.$tag === 4) {
              const _PatchUpdate = _bind$2;
              const _row = _PatchUpdate._0;
              _M0MPC15array5Array4pushGRPC16string10StringViewE(changes, new _M0TP214newtype_2dstar17sqlite__changeset6Change(indirect, new _M0DTP214newtype_2dstar17sqlite__changeset2Op11PatchDelete(copy_rows ? _M0MPC15array5Array4copyGRP214newtype_2dstar17sqlite__changeset4CellE(_keys) : _keys)));
              _M0MPC15array5Array4pushGRPC16string10StringViewE(changes, new _M0TP214newtype_2dstar17sqlite__changeset6Change(indirect, new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Insert(copy_rows ? _M0MPC15array5Array4copyGRP214newtype_2dstar17sqlite__changeset4CellE(_row) : _row)));
              return;
            } else {
              break _L;
            }
          }
          default: {
            break _L;
          }
        }
      }
    }
    _M0MPC15array5Array4pushGRPC16string10StringViewE(changes, copy_rows ? _M0MP214newtype_2dstar17sqlite__changeset6Change4copy(change) : change);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport12merge__tableN8registerS4455(i, claim, index, key, other) {
    const _p$3 = claim.source;
    if (!$bytes_equal(key, _p$3)) {
      const c = _M0MPB3Map13get__or__initGzRP214newtype_2dstar17sqlite__changeset10ContendersE(index, key, () => new _M0TP214newtype_2dstar17sqlite__changeset10Contenders(i, other));
      if (_M0IP016_24default__implPB2Eq10not__equalGOzE(c.partner, other)) {
        c.partner = undefined;
        return;
      } else {
        return;
      }
    } else {
      return;
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport12merge__tableN7blockedS4456(owners, moves, claim, key, c) {
    if (_M0MPB3Map8containsGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(owners, key)) {
      return true;
    } else {
      let _tmp;
      const _bind$2 = c.first;
      if (_bind$2 < 0 || _bind$2 >= moves.len) {
        $panic();
      }
      const _p$3 = moves.buf[_bind$2].source;
      const _p$4 = claim.source;
      if (!$bytes_equal(_p$3, _p$4)) {
        _tmp = true;
      } else {
        const _bind$3 = c.partner;
        _tmp = _bind$3 === undefined;
      }
      return _tmp;
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport12merge__table(self, tables, lhs, rhs, policy, materialize) {
    const _bind$2 = lhs.raw_name;
    const _bind$3 = lhs.pk;
    const _bind$4 = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset6ChangeE([], 0);
    const table = new _M0TP214newtype_2dstar17sqlite__changeset5Table(_bind$2, _bind$3, _bind$4);
    const _bind$5 = _M0FP214newtype_2dstar17sqlite__changeset19first__pk__mismatch(lhs.pk, rhs.pk);
    if (_bind$5 === undefined) {
    } else {
      const _Some = _bind$5;
      const _col = _Some;
      _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport4note(self, 4, tables, undefined, _col);
      return table;
    }
    const _bind$6 = [];
    const owners = _M0MPB3Map3MapGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(new _M0TPB9ArrayViewGUzRP214newtype_2dstar17sqlite__changeset10BranchRowsEE(_bind$6, 0, 0), undefined);
    let position = 0;
    const _it = _M0MPB3Map5iter2GiRP214newtype_2dstar17sqlite__changeset8GroupRowE(lhs.rows);
    while (true) {
      const _bind$7 = _M0MPB5Iter24nextGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(_it);
      if (_bind$7 === undefined) {
        break;
      } else {
        const _Some = _bind$7;
        const _x = _Some;
        const _row = _x._1;
        _M0MPB3Map3setGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(owners, _row.original, new _M0DTP214newtype_2dstar17sqlite__changeset10BranchRows9LocalOnly(new _M0TP214newtype_2dstar17sqlite__changeset11BranchEntry(position, _row)));
        const _tmp = position;
        const _bind$8 = _row.replacement;
        position = _tmp + (_bind$8 === undefined ? 1 : 2) | 0;
        continue;
      }
    }
    position = 0;
    const _it$2 = _M0MPB3Map5iter2GiRP214newtype_2dstar17sqlite__changeset8GroupRowE(rhs.rows);
    while (true) {
      const _bind$7 = _M0MPB5Iter24nextGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(_it$2);
      if (_bind$7 === undefined) {
        break;
      } else {
        const _Some = _bind$7;
        const _x = _Some;
        const _row = _x._1;
        const entry = new _M0TP214newtype_2dstar17sqlite__changeset11BranchEntry(position, _row);
        const _tmp = _row.original;
        let _tmp$2;
        _L: {
          _L$2: {
            const _bind$8 = _M0MPB3Map3getGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(owners, _row.original);
            if (_bind$8 === undefined) {
              break _L$2;
            } else {
              const _Some$2 = _bind$8;
              const _x$2 = _Some$2;
              if (_x$2.$tag === 0) {
                const _LocalOnly = _x$2;
                const _first = _LocalOnly._0;
                _tmp$2 = new _M0DTP214newtype_2dstar17sqlite__changeset10BranchRows12BothBranches(_first, entry);
              } else {
                break _L$2;
              }
            }
            break _L;
          }
          _tmp$2 = new _M0DTP214newtype_2dstar17sqlite__changeset10BranchRows10RemoteOnly(entry);
        }
        _M0MPB3Map3setGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(owners, _tmp, _tmp$2);
        const _tmp$3 = position;
        const _bind$8 = _row.replacement;
        position = _tmp$3 + (_bind$8 === undefined ? 1 : 2) | 0;
        continue;
      }
    }
    const moves = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset7KeyMoveE([], 0);
    const _it$3 = _M0MPB3Map5iter2GzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(owners);
    _L: while (true) {
      const _bind$7 = _M0MPB5Iter24nextGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(_it$3);
      if (_bind$7 === undefined) {
        break;
      } else {
        const _Some = _bind$7;
        const _x = _Some;
        const _key = _x._0;
        const _entries = _x._1;
        let _bind$8;
        let entry;
        _L$2: {
          _L$3: {
            switch (_entries.$tag) {
              case 2: {
                const _BothBranches = _entries;
                const _a = _BothBranches._0;
                const _b = _BothBranches._1;
                const _bind$9 = _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport10merge__row(self, tables, { _0: _a.position, _1: _b.position }, lhs, _a.row, _b.row, policy);
                if (_bind$9 === undefined) {
                  continue _L;
                } else {
                  const _Some$2 = _bind$9;
                  _bind$8 = _Some$2;
                }
                break;
              }
              case 0: {
                const _LocalOnly = _entries;
                const _entry = _LocalOnly._0;
                entry = _entry;
                break _L$3;
              }
              default: {
                const _RemoteOnly = _entries;
                const _entry$2 = _RemoteOnly._0;
                entry = _entry$2;
                break _L$3;
              }
            }
            break _L$2;
          }
          _bind$8 = { _0: entry.row.change, _1: entry.row.replacement };
        }
        const _change = _bind$8._0;
        const _deletion = _bind$8._1;
        const claim = _M0FP214newtype_2dstar17sqlite__changeset9key__move(_key, _change, _entries, table, lhs.columns, policy);
        if (claim === undefined) {
        } else {
          const _Some$2 = claim;
          const _item = _Some$2;
          _M0MPC15array5Array4pushGRPC16string10StringViewE(moves, _item);
        }
        if (materialize) {
          const replacement = claim === undefined ? _deletion : undefined;
          _M0FP214newtype_2dstar17sqlite__changeset14append__change(_bind$4, _change, replacement, false);
        }
        continue;
      }
    }
    if (moves.len === 0) {
      return table;
    }
    _M0MPC15array5Array8sort__byGRP214newtype_2dstar17sqlite__changeset7KeyMoveE(moves, (a, b) => _M0MPC15bytes5Bytes16lexical__compare(a.source, b.source));
    if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset14ConflictPolicyE(policy, 0)) {
      const _bind$7 = moves.len;
      const _bind$8 = moves.buf;
      let _tmp = 0;
      while (true) {
        const _ = _tmp;
        if (_ < _bind$7) {
          const claim = _bind$8[_];
          _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport13check__target(self, tables, owners, claim, undefined);
          _tmp = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      return table;
    }
    const choices = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset7KeyMoveE([], 0);
    const _bind$7 = [];
    const left = _M0MPB3Map3MapGzRP214newtype_2dstar17sqlite__changeset10ContendersE(new _M0TPB9ArrayViewGUzRP214newtype_2dstar17sqlite__changeset10ContendersEE(_bind$7, 0, 0), undefined);
    const _bind$8 = [];
    const right = _M0MPB3Map3MapGzRP214newtype_2dstar17sqlite__changeset10ContendersE(new _M0TPB9ArrayViewGUzRP214newtype_2dstar17sqlite__changeset10ContendersEE(_bind$8, 0, 0), undefined);
    const _bind$9 = moves.len;
    const _bind$10 = moves.buf;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < _bind$9) {
        const claim = _bind$10[i];
        _L$2: {
          const _bind$11 = claim.alternative;
          if (_bind$11 === undefined) {
            break _L$2;
          } else {
            const _Some = _bind$11;
            const _alt = _Some;
            _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport12merge__tableN8registerS4455(i, claim, left, claim.target, _alt);
            _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport12merge__tableN8registerS4455(i, claim, right, _alt, claim.target);
            let _tmp$2;
            const _p$3 = claim.target;
            const _p$4 = claim.source;
            if (!$bytes_equal(_p$3, _p$4)) {
              const _p$5 = claim.source;
              _tmp$2 = !$bytes_equal(_alt, _p$5);
            } else {
              _tmp$2 = false;
            }
            if (_tmp$2) {
              _M0MPC15array5Array4pushGRPC16string10StringViewE(choices, claim);
            }
          }
          break _L$2;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _bind$11 = moves.len;
    const _bind$12 = moves.buf;
    let _tmp$2 = 0;
    while (true) {
      const _ = _tmp$2;
      if (_ < _bind$11) {
        const claim = _bind$12[_];
        _L$2: {
          const _bind$13 = claim.alternative;
          if (_bind$13 === undefined) {
            let blocker;
            _L$3: {
              _L$4: {
                const _bind$14 = _M0MPB3Map3getGzRP214newtype_2dstar17sqlite__changeset10ContendersE(left, claim.target);
                const _bind$15 = _M0MPB3Map3getGzRP214newtype_2dstar17sqlite__changeset10ContendersE(right, claim.target);
                if (_bind$14 === undefined) {
                  break _L$4;
                } else {
                  const _Some = _bind$14;
                  const _a = _Some;
                  if (_bind$15 === undefined) {
                    break _L$4;
                  } else {
                    const _Some$2 = _bind$15;
                    const _b = _Some$2;
                    const _p$3 = _a.first;
                    const _p$4 = _b.first;
                    const _bind$16 = _p$3 < _p$4 ? _p$3 : _p$4;
                    if (_bind$16 < 0 || _bind$16 >= moves.len) {
                      $panic();
                    }
                    blocker = moves.buf[_bind$16].source;
                  }
                }
                break _L$3;
              }
              blocker = undefined;
            }
            _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport13check__target(self, tables, owners, claim, blocker);
          } else {
            break _L$2;
          }
          break _L$2;
        }
        _tmp$2 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _bind$13 = choices.len;
    const _bind$14 = choices.buf;
    let _tmp$3 = 0;
    while (true) {
      const _ = _tmp$3;
      if (_ < _bind$13) {
        const claim = _bind$14[_];
        const _p$3 = claim.alternative;
        let alt;
        if (_p$3 === undefined) {
          alt = $panic();
        } else {
          const _p$4 = _p$3;
          alt = _p$4;
        }
        if (_M0MP214newtype_2dstar17sqlite__changeset14ConflictReport12merge__tableN7blockedS4456(owners, moves, claim, claim.target, _M0MPB3Map2atGzRP214newtype_2dstar17sqlite__changeset10ContendersE(left, claim.target))) {
          if (_M0MP214newtype_2dstar17sqlite__changeset14ConflictReport12merge__tableN7blockedS4456(owners, moves, claim, alt, _M0MPB3Map2atGzRP214newtype_2dstar17sqlite__changeset10ContendersE(right, alt))) {
            const _bind$15 = _M0MPB3Map2atGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(owners, claim.source);
            if (_bind$15.$tag === 2) {
              const _BothBranches = _bind$15;
              const _a = _BothBranches._0;
              const _b = _BothBranches._1;
              _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport4note(self, 5, tables, { _0: _a.position, _1: _b.position }, claim.column);
            }
          }
        }
        _tmp$3 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return table;
  }
  function _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta6commitGziE(self) {
    const _bind$2 = self.pending;
    if (_bind$2 === undefined) {
      return;
    } else {
      const _Some = _bind$2;
      const _changes = _Some;
      const _it = _M0MPB3Map5iter2GzOiE(_changes);
      while (true) {
        const _bind$3 = _M0MPB5Iter24nextGzOiE(_it);
        if (_bind$3 === undefined) {
          return;
        } else {
          const _Some$2 = _bind$3;
          const _x = _Some$2;
          const _key = _x._0;
          const _value = _x._1;
          if (_value === undefined) {
            _M0MPB3Map6removeGziE(self.base, _key);
          } else {
            const _Some$3 = _value;
            const _v = _Some$3;
            _M0MPB3Map3setGziE(self.base, _key, _v);
          }
          continue;
        }
      }
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta6commitGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self) {
    const _bind$2 = self.pending;
    if (_bind$2 === undefined) {
      return;
    } else {
      const _Some = _bind$2;
      const _changes = _Some;
      const _it = _M0MPB3Map5iter2GiORP214newtype_2dstar17sqlite__changeset8GroupRowE(_changes);
      while (true) {
        const _bind$3 = _M0MPB5Iter24nextGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(_it);
        if (_bind$3 === undefined) {
          return;
        } else {
          const _Some$2 = _bind$3;
          const _x = _Some$2;
          const _key = _x._0;
          const _value = _x._1;
          if (_value === undefined) {
            _M0MPB3Map6removeGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self.base, _key);
          } else {
            const _Some$3 = _value;
            const _v = _Some$3;
            _M0MPB3Map3setGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self.base, _key, _v);
          }
          continue;
        }
      }
    }
  }
  function _M0FP214newtype_2dstar17sqlite__changeset14patch__overlay(pk, first, last) {
    const _bind$2 = last.len;
    const _bind$3 = last.buf;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < _bind$2) {
        const cell = _bind$3[i];
        if ((i >>> 0 < pk.length ? pk[i] : $oob()) !== 0 || _M0IP214newtype_2dstar17sqlite__changeset4CellPB2Eq5equal(cell, _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__)) {
          if (i < 0 || i >= first.len) {
            $panic();
          }
          const _bind$4 = first.buf[i];
          if (i < 0 || i >= last.len) {
            $panic();
          }
          last.buf[i] = _bind$4;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        return;
      }
    }
  }
  function _M0FP214newtype_2dstar17sqlite__changeset12restore__old(row, earlier) {
    const _bind$2 = earlier.len;
    const _bind$3 = earlier.buf;
    let _tmp = 0;
    while (true) {
      const col = _tmp;
      if (col < _bind$2) {
        const cell = _bind$3[col];
        if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(cell, _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__)) {
          if (col < 0 || col >= row.len) {
            $panic();
          }
          row.buf[col] = cell;
        }
        _tmp = col + 1 | 0;
        continue;
      } else {
        return;
      }
    }
  }
  function _M0FP214newtype_2dstar17sqlite__changeset22sparse__update_2einner(pk, old, new$$, previous, previous_is_sparse) {
    let changed = false;
    const _bind$2 = new$$.len;
    let _tmp = 0;
    while (true) {
      const col = _tmp;
      if (col < _bind$2) {
        _L: {
          if (col < 0 || col >= new$$.len) {
            $panic();
          }
          const _bind$3 = new$$.buf[col];
          if (_bind$3.$tag === 0) {
            if (previous === undefined) {
            } else {
              const _Some = previous;
              const _values = _Some;
              if (col < 0 || col >= _values.len) {
                $panic();
              }
              const _bind$4 = _values.buf[col];
              if (col < 0 || col >= new$$.len) {
                $panic();
              }
              new$$.buf[col] = _bind$4;
              if (previous_is_sparse) {
                if (col < 0 || col >= new$$.len) {
                  $panic();
                }
                if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(new$$.buf[col], _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__)) {
                  changed = true;
                }
                break _L;
              }
            }
          }
          if (col < 0 || col >= new$$.len) {
            $panic();
          }
          const _tmp$2 = new$$.buf[col];
          if (col < 0 || col >= old.len) {
            $panic();
          }
          if (_M0IP214newtype_2dstar17sqlite__changeset4CellPB2Eq5equal(_tmp$2, old.buf[col])) {
            const _bind$4 = _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__;
            if (col < 0 || col >= new$$.len) {
              $panic();
            }
            new$$.buf[col] = _bind$4;
            if ((col >>> 0 < pk.length ? pk[col] : $oob()) === 0) {
              const _bind$5 = _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__;
              if (col < 0 || col >= old.len) {
                $panic();
              }
              old.buf[col] = _bind$5;
            }
          } else {
            if (col < 0 || col >= new$$.len) {
              $panic();
            }
            if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(new$$.buf[col], _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__)) {
              changed = true;
            }
          }
          break _L;
        }
        _tmp = col + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return changed ? new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Update(old, new$$) : undefined;
  }
  function _M0FP214newtype_2dstar17sqlite__changeset12compose__ops(pk, first, second) {
    _L: {
      _L$2: {
        const _bind$2 = first.change.op;
        switch (_bind$2.$tag) {
          case 0: {
            const _Insert = _bind$2;
            const _a = _Insert._0;
            switch (second.$tag) {
              case 2: {
                const _Update = second;
                const _b = _Update._1;
                _M0FP214newtype_2dstar17sqlite__changeset15fill__undefined(_b, _a);
                return new _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE2Ok(new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Insert(_b));
              }
              case 4: {
                const _PatchUpdate = second;
                const _b$2 = _PatchUpdate._0;
                _M0FP214newtype_2dstar17sqlite__changeset14patch__overlay(pk, _a, _b$2);
                return new _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE2Ok(new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Insert(_b$2));
              }
              case 1: {
                break _L$2;
              }
              case 3: {
                break _L$2;
              }
              default: {
                break _L;
              }
            }
          }
          case 2: {
            const _Update$2 = _bind$2;
            const _a$2 = _Update$2._0;
            const _b$3 = _Update$2._1;
            switch (second.$tag) {
              case 2: {
                const _Update$3 = second;
                const _old = _Update$3._0;
                const _new = _Update$3._1;
                _M0FP214newtype_2dstar17sqlite__changeset12restore__old(_old, _a$2);
                return new _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE2Ok(_M0FP214newtype_2dstar17sqlite__changeset22sparse__update_2einner(pk, _old, _new, _b$3, first.composed));
              }
              case 1: {
                const _Delete = second;
                const _row = _Delete._0;
                _M0FP214newtype_2dstar17sqlite__changeset12restore__old(_row, _a$2);
                return new _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE2Ok(new _M0DTP214newtype_2dstar17sqlite__changeset2Op6Delete(_row));
              }
              default: {
                break _L;
              }
            }
          }
          case 1: {
            const _Delete$2 = _bind$2;
            const _old$2 = _Delete$2._0;
            if (second.$tag === 0) {
              const _Insert$2 = second;
              const _new$2 = _Insert$2._0;
              return new _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE2Ok(_M0FP214newtype_2dstar17sqlite__changeset22sparse__update_2einner(pk, _M0MPC15array5Array4copyGRP214newtype_2dstar17sqlite__changeset4CellE(_old$2), _new$2, undefined, false));
            } else {
              break _L;
            }
          }
          case 4: {
            const _PatchUpdate$2 = _bind$2;
            const _a$3 = _PatchUpdate$2._0;
            switch (second.$tag) {
              case 4: {
                const _PatchUpdate$3 = second;
                const _b$4 = _PatchUpdate$3._0;
                _M0FP214newtype_2dstar17sqlite__changeset14patch__overlay(pk, _a$3, _b$4);
                return new _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE2Ok(new _M0DTP214newtype_2dstar17sqlite__changeset2Op11PatchUpdate(_b$4));
              }
              case 3: {
                return new _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE2Ok(_M0MPC16option6Option10unwrap__orGRPC16string10StringViewE(first.replacement, second));
              }
              default: {
                break _L;
              }
            }
          }
          default: {
            const _PatchDelete = _bind$2;
            const _keys = _PatchDelete._0;
            if (second.$tag === 0) {
              const _Insert$2 = second;
              const _row$2 = _Insert$2._0;
              return _M0IPC15array5ArrayPB2Eq5equalGRP214newtype_2dstar17sqlite__changeset4CellE(_keys, _row$2) ? new _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE2Ok(undefined) : new _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE2Ok(new _M0DTP214newtype_2dstar17sqlite__changeset2Op11PatchUpdate(_row$2));
            } else {
              break _L;
            }
          }
        }
      }
      return new _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE2Ok(undefined);
    }
    return new _M0DTPB6ResultGORP214newtype_2dstar17sqlite__changeset2OpuE3Err(undefined);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3getGziE(self, key) {
    const _bind$2 = self.pending;
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const _changes = _Some;
      const _bind$3 = _M0MPB3Map3getGzOiE(_changes, key);
      if (_bind$3.$tag === 1) {
        const _Some$2 = _bind$3;
        const _value = _Some$2._0;
        return _value;
      }
    }
    return _M0MPB3Map3getGziE(self.base, key);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3getGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, key) {
    const _bind$2 = self.pending;
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const _changes = _Some;
      const _bind$3 = _M0MPB3Map3getGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(_changes, key);
      if (_bind$3.$tag === 1) {
        const _Some$2 = _bind$3;
        const _value = _Some$2._0;
        return _value;
      }
    }
    return _M0MPB3Map3getGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self.base, key);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3putGziE(self, key, value) {
    const _bind$2 = self.pending;
    if (_bind$2 === undefined) {
      if (value === undefined) {
        _M0MPB3Map6removeGziE(self.base, key);
        return;
      } else {
        const _Some = value;
        const _v = _Some;
        _M0MPB3Map3setGziE(self.base, key, _v);
        return;
      }
    } else {
      const _Some = _bind$2;
      const _changes = _Some;
      _M0MPB3Map3setGzOiE(_changes, key, value);
      return;
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3putGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self, key, value) {
    const _bind$2 = self.pending;
    if (_bind$2 === undefined) {
      if (value === undefined) {
        _M0MPB3Map6removeGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self.base, key);
        return;
      } else {
        const _Some = value;
        const _v = _Some;
        _M0MPB3Map3setGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self.base, key, _v);
        return;
      }
    } else {
      const _Some = _bind$2;
      const _changes = _Some;
      _M0MPB3Map3setGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(_changes, key, value);
      return;
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset9GroupEdit3addN8conflictS4702(table_index, change_index, column) {
    const _p$3 = _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode16SequenceConflict__;
    const _p$4 = undefined;
    const _p$5 = table_index;
    const _p$6 = change_index;
    const _p$7 = column;
    return new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$3, _p$4, _p$5, _p$6, _p$7, undefined);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset9GroupEdit3add(self, table, incoming, ordinal, table_index, change_index) {
    const columns = self.table.columns;
    const key = _M0FP214newtype_2dstar17sqlite__changeset8row__key(table, incoming, columns);
    let id;
    let prior;
    _L: {
      const _bind$2 = _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3getGziE(self.index, key);
      if (_bind$2 === undefined) {
        id = ordinal;
        prior = undefined;
        break _L;
      } else {
        const _Some = _bind$2;
        const _found = _Some;
        id = _found;
        prior = _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3getGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self.rows, _found);
        break _L;
      }
    }
    let destination = key;
    const _bind$2 = _M0FP214newtype_2dstar17sqlite__changeset19key__change__column(incoming.op, columns);
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const _col = _Some;
      destination = _M0FP214newtype_2dstar17sqlite__changeset9next__key(table, incoming, columns);
      const _p$3 = destination;
      if (!$bytes_equal(_p$3, key)) {
        const _bind$3 = _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3getGziE(self.index, destination);
        if (_bind$3 === undefined) {
        } else {
          const _Some$2 = _bind$3;
          const _other = _Some$2;
          if (_other !== id) {
            return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset9GroupEdit3addN8conflictS4702(table_index, change_index, _col));
          }
        }
      }
    }
    let original = key;
    let replacement = undefined;
    let change;
    if (prior === undefined) {
      _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3putGziE(self.index, key, id);
      change = incoming;
    } else {
      const _Some = prior;
      const _row = _Some;
      const _p$3 = _row.current;
      if (!$bytes_equal(_p$3, key)) {
        if (0 >= columns.len) {
          $panic();
        }
        return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset9GroupEdit3addN8conflictS4702(table_index, change_index, columns.buf[0]));
      }
      original = _row.original;
      const _bind$3 = _row.replacement;
      if (_bind$3 === undefined) {
      } else {
        self.extra_records = self.extra_records - 1 | 0;
      }
      let _tmp;
      _L$2: {
        _L$3: {
          _L$4: {
            _L$5: {
              const _bind$4 = _row.change.op;
              const _bind$5 = incoming.op;
              switch (_bind$4.$tag) {
                case 1: {
                  const _Delete = _bind$4;
                  const _old = _Delete._0;
                  switch (_bind$5.$tag) {
                    case 0: {
                      const _Insert = _bind$5;
                      const _new = _Insert._0;
                      let _tmp$2;
                      let _p$4;
                      _L$6: {
                        _L$7: {
                          const _p$5 = columns.len;
                          const _p$6 = columns.buf;
                          let _tmp$3 = 0;
                          while (true) {
                            const _p$7 = _tmp$3;
                            if (_p$7 < _p$5) {
                              const _p$8 = _p$6[_p$7];
                              if (_p$8 < 0 || _p$8 >= _old.len) {
                                $panic();
                              }
                              const _tmp$4 = _old.buf[_p$8];
                              if (_p$8 < 0 || _p$8 >= _new.len) {
                                $panic();
                              }
                              if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(_tmp$4, _new.buf[_p$8])) {
                                _p$4 = true;
                                break _L$7;
                              }
                              _tmp$3 = _p$7 + 1 | 0;
                              continue;
                            } else {
                              break;
                            }
                          }
                          _tmp$2 = false;
                          break _L$6;
                        }
                        _tmp$2 = _p$4;
                      }
                      if (_tmp$2) {
                        _tmp = _row.change.op;
                      } else {
                        _tmp = undefined;
                      }
                      break;
                    }
                    case 2: {
                      break _L$5;
                    }
                    case 4: {
                      break _L$5;
                    }
                    default: {
                      break _L$3;
                    }
                  }
                  break;
                }
                case 3: {
                  const _PatchDelete = _bind$4;
                  const _keys = _PatchDelete._0;
                  switch (_bind$5.$tag) {
                    case 0: {
                      const _Insert$2 = _bind$5;
                      const _new$2 = _Insert$2._0;
                      let replaced = false;
                      const _bind$6 = columns.len;
                      const _bind$7 = columns.buf;
                      let _tmp$3 = 0;
                      while (true) {
                        const i = _tmp$3;
                        if (i < _bind$6) {
                          const col = _bind$7[i];
                          if (i < 0 || i >= _keys.len) {
                            $panic();
                          }
                          const _tmp$4 = _keys.buf[i];
                          if (col < 0 || col >= _new$2.len) {
                            $panic();
                          }
                          if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(_tmp$4, _new$2.buf[col])) {
                            replaced = true;
                            break;
                          }
                          _tmp$3 = i + 1 | 0;
                          continue;
                        } else {
                          break;
                        }
                      }
                      _tmp = replaced ? _row.change.op : undefined;
                      break;
                    }
                    case 2: {
                      break _L$5;
                    }
                    case 4: {
                      break _L$5;
                    }
                    default: {
                      break _L$3;
                    }
                  }
                  break;
                }
                default: {
                  switch (_bind$5.$tag) {
                    case 2: {
                      break _L$5;
                    }
                    case 4: {
                      break _L$5;
                    }
                    default: {
                      break _L$3;
                    }
                  }
                }
              }
              break _L$4;
            }
            _tmp = _row.replacement;
          }
          break _L$2;
        }
        _tmp = undefined;
      }
      replacement = _tmp;
      const _bind$4 = _M0FP214newtype_2dstar17sqlite__changeset12compose__ops(table.pk, _row, incoming.op);
      if (_bind$4.$tag === 0) {
        if (0 >= columns.len) {
          $panic();
        }
        return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset9GroupEdit3addN8conflictS4702(table_index, change_index, columns.buf[0]));
      } else {
        const _Ok = _bind$4;
        const _x = _Ok._0;
        if (_x === undefined) {
          _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3putGziE(self.index, key, undefined);
          const _p$4 = original;
          if (!$bytes_equal(_p$4, key)) {
            _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3putGziE(self.index, original, undefined);
          }
          _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3putGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self.rows, id, undefined);
          return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(true);
        } else {
          const _Some$2 = _x;
          const _op = _Some$2;
          const _bind$5 = _row.change.indirect && incoming.indirect;
          change = new _M0TP214newtype_2dstar17sqlite__changeset6Change(_bind$5, _op);
        }
      }
    }
    const composed = !(prior === undefined);
    const _bind$3 = replacement;
    if (_bind$3 === undefined) {
    } else {
      const _bind$4 = change.op;
      if (_bind$4.$tag === 2) {
        const _Update = _bind$4;
        const _new = _Update._1;
        _L$2: {
          _L$3: {
            const _p$3 = destination;
            const _p$4 = original;
            if (!$bytes_equal(_p$3, _p$4)) {
              break _L$3;
            } else {
              let _tmp;
              let _p$5;
              _L$4: {
                _L$5: {
                  const _p$6 = columns.len;
                  const _p$7 = columns.buf;
                  let _tmp$2 = 0;
                  while (true) {
                    const _p$8 = _tmp$2;
                    if (_p$8 < _p$6) {
                      const _p$9 = _p$7[_p$8];
                      if (_p$9 < 0 || _p$9 >= _new.len) {
                        $panic();
                      }
                      if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(_new.buf[_p$9], _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__)) {
                        _p$5 = true;
                        break _L$5;
                      }
                      _tmp$2 = _p$8 + 1 | 0;
                      continue;
                    } else {
                      break;
                    }
                  }
                  _tmp = false;
                  break _L$4;
                }
                _tmp = _p$5;
              }
              if (!_tmp) {
                break _L$3;
              }
            }
            break _L$2;
          }
          replacement = undefined;
        }
      }
    }
    const _bind$4 = replacement;
    if (_bind$4 === undefined) {
    } else {
      self.extra_records = self.extra_records + 1 | 0;
    }
    const _bind$5 = change.op;
    if (_bind$5.$tag === 1) {
      destination = original;
    } else {
      const _bind$6 = change.op;
      if (_bind$6.$tag === 0) {
        original = destination;
      }
    }
    const _p$3 = destination;
    if (!$bytes_equal(key, _p$3)) {
      const _p$4 = original;
      if (!$bytes_equal(key, _p$4)) {
        _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3putGziE(self.index, key, undefined);
      }
      _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3putGziE(self.index, destination, id);
    }
    _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta3putGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self.rows, id, new _M0TP214newtype_2dstar17sqlite__changeset8GroupRow(original, destination, change, composed, replacement));
    return new _M0DTPC16result6ResultGbRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(false);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset9GroupEdit3new(previous, input) {
    let table;
    if (previous === undefined) {
      const _tmp = input.raw_name;
      const _tmp$2 = input.pk;
      const _tmp$3 = _M0MP214newtype_2dstar17sqlite__changeset5Table11pk__columns(input);
      const _bind$2 = [];
      const _tmp$4 = _M0MPB3Map3MapGziE(new _M0TPB9ArrayViewGUziEE(_bind$2, 0, 0), undefined);
      const _bind$3 = [];
      table = new _M0TP214newtype_2dstar17sqlite__changeset10GroupTable(_tmp, _tmp$2, _tmp$3, _tmp$4, _M0MPB3Map3MapGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(new _M0TPB9ArrayViewGUiRP214newtype_2dstar17sqlite__changeset8GroupRowEE(_bind$3, 0, 0), undefined));
    } else {
      const _Some = previous;
      table = _Some;
    }
    const _tmp = table.index;
    let _tmp$2;
    if (previous === undefined) {
      _tmp$2 = undefined;
    } else {
      const _bind$2 = [];
      _tmp$2 = _M0MPB3Map3MapGzOiE(new _M0TPB9ArrayViewGUzOiEE(_bind$2, 0, 0), undefined);
    }
    const _bind$2 = new _M0TP214newtype_2dstar17sqlite__changeset10GroupDeltaGziE(_tmp, _tmp$2);
    const _tmp$3 = table.rows;
    let _tmp$4;
    if (previous === undefined) {
      _tmp$4 = undefined;
    } else {
      const _bind$3 = [];
      _tmp$4 = _M0MPB3Map3MapGiORP214newtype_2dstar17sqlite__changeset8GroupRowE(new _M0TPB9ArrayViewGUiORP214newtype_2dstar17sqlite__changeset8GroupRowEE(_bind$3, 0, 0), undefined);
    }
    const _bind$3 = new _M0TP214newtype_2dstar17sqlite__changeset10GroupDeltaGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(_tmp$3, _tmp$4);
    return new _M0TP214newtype_2dstar17sqlite__changeset9GroupEdit(table, _bind$2, _bind$3, 0);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset11Changegroup10accumulate(self, batch, size, cells) {
    const _bind$2 = self.format;
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const _fmt = _Some;
      if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset6FormatE(_fmt, batch.format)) {
        const _p$3 = batch.tables;
        if (!(_p$3.len === 0)) {
          const _p$4 = _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14FormatMismatch__;
          const _p$5 = undefined;
          const _p$6 = undefined;
          const _p$7 = undefined;
          return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$4, _p$5, _M0MP214newtype_2dstar17sqlite__changeset11Changegroup10accumulateN6constrS4778, _p$6, _p$7, undefined));
        }
        const _p$4 = _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14FormatMismatch__;
        const _p$5 = undefined;
        const _p$6 = undefined;
        const _p$7 = undefined;
        const _p$8 = undefined;
        return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$4, _p$5, _p$6, _p$7, _p$8, undefined));
      }
    }
    const _bind$3 = [];
    const edits = _M0MPB3Map3MapGzRP214newtype_2dstar17sqlite__changeset9GroupEditE(new _M0TPB9ArrayViewGUzRP214newtype_2dstar17sqlite__changeset9GroupEditEE(_bind$3, 0, 0), undefined);
    const before = self.counts;
    let ordinal = before.input_changes;
    let cancellations = before.cancellations;
    const _bind$4 = batch.tables;
    const _bind$5 = _bind$4.len;
    const _bind$6 = _bind$4.buf;
    let _tmp = 0;
    while (true) {
      const table_index = _tmp;
      if (table_index < _bind$5) {
        const input = _bind$6[table_index];
        const name = _M0FP214newtype_2dstar17sqlite__changeset10fold__name(input.raw_name);
        const edit = _M0MPB3Map13get__or__initGzRP214newtype_2dstar17sqlite__changeset9GroupEditE(edits, name, () => _M0MP214newtype_2dstar17sqlite__changeset9GroupEdit3new(_M0MPB3Map3getGzRP214newtype_2dstar17sqlite__changeset10GroupTableE(self.tables, name), input));
        const _bind$7 = _M0FP214newtype_2dstar17sqlite__changeset19first__pk__mismatch(input.pk, edit.table.pk);
        if (_bind$7 === undefined) {
        } else {
          const _Some = _bind$7;
          const _col = _Some;
          const _p$3 = _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14SchemaMismatch__;
          const _p$4 = undefined;
          const _p$5 = table_index;
          const _p$6 = undefined;
          const _p$7 = _col;
          return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$3, _p$4, _p$5, _p$6, _p$7, undefined));
        }
        const _bind$8 = input.changes;
        const _bind$9 = _bind$8.len;
        const _bind$10 = _bind$8.buf;
        let _tmp$2 = 0;
        while (true) {
          const change_index = _tmp$2;
          if (change_index < _bind$9) {
            const row = _bind$10[change_index];
            const _bind$11 = _M0MP214newtype_2dstar17sqlite__changeset9GroupEdit3add(edit, input, _M0MP214newtype_2dstar17sqlite__changeset6Change6detach(row), ordinal, table_index, change_index);
            let _tmp$3;
            if (_bind$11.$tag === 1) {
              const _ok = _bind$11;
              _tmp$3 = _ok._0;
            } else {
              return _bind$11;
            }
            if (_tmp$3) {
              cancellations = cancellations + 1 | 0;
            }
            ordinal = ordinal + 1 | 0;
            _tmp$2 = change_index + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        _tmp = table_index + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    let output_tables = before.output_tables;
    let output_changes = before.output_changes;
    const _it = _M0MPB3Map5iter2GzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(edits);
    while (true) {
      const _bind$7 = _M0MPB5Iter24nextGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(_it);
      if (_bind$7 === undefined) {
        break;
      } else {
        const _Some = _bind$7;
        const _x = _Some;
        const _name = _x._0;
        const _edit = _x._1;
        const _bind$8 = _M0MPB3Map3getGzRP214newtype_2dstar17sqlite__changeset10GroupTableE(self.tables, _name);
        if (_bind$8 === undefined) {
        } else {
          const _Some$2 = _bind$8;
          const _previous = _Some$2;
          const _p$3 = _previous.rows;
          if (!(_p$3.size === 0)) {
            output_tables = output_tables - 1 | 0;
            const _tmp$2 = output_changes;
            const _p$4 = _previous.rows;
            output_changes = _tmp$2 - _p$4.size | 0;
          }
        }
        output_changes = output_changes + _edit.extra_records | 0;
        _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta6commitGziE(_edit.index);
        _M0MP214newtype_2dstar17sqlite__changeset10GroupDelta6commitGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(_edit.rows);
        _M0MPB3Map3setGzRP214newtype_2dstar17sqlite__changeset10GroupTableE(self.tables, _name, _edit.table);
        const _p$3 = _edit.table.rows;
        if (!(_p$3.size === 0)) {
          output_tables = output_tables + 1 | 0;
          const _tmp$2 = output_changes;
          const _p$4 = _edit.table.rows;
          output_changes = _tmp$2 + _p$4.size | 0;
        }
        continue;
      }
    }
    self.format = batch.format;
    self.counts = new _M0TP214newtype_2dstar17sqlite__changeset16ChangegroupStats(before.input_bytes + size | 0, before.input_tables + batch.tables.len | 0, before.input_cells + cells | 0, ordinal, output_tables, output_changes, cancellations);
    return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(undefined);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset11Changegroup10cumulative(self, e) {
    const _bind$2 = _M0MP214newtype_2dstar17sqlite__changeset12SessionError4code(e);
    if (_bind$2.$tag === 1) {
      const _LimitExceeded = _bind$2;
      const _budget = _LimitExceeded._0;
      const _seen = _LimitExceeded._2;
      let limit;
      let prior;
      _L: {
        switch (_budget) {
          case 0: {
            limit = self.limits.max_bytes;
            prior = self.counts.input_bytes;
            break _L;
          }
          case 3: {
            limit = self.limits.max_tables;
            prior = self.counts.input_tables;
            break _L;
          }
          case 2: {
            limit = self.limits.max_cells;
            prior = self.counts.input_cells;
            break _L;
          }
          default: {
            return e;
          }
        }
      }
      const _p$3 = BigInt.asUintN(64, BigInt.asUintN(64, BigInt(prior)) + BigInt.asUintN(64, BigInt(_seen)));
      const total = BigInt.asIntN(64, _p$3) > BigInt.asIntN(64, 2147483647n) ? 2147483647 : Number(BigInt.asIntN(32, _p$3)) | 0;
      return new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(new _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13LimitExceeded(_budget, limit, total), _M0MP214newtype_2dstar17sqlite__changeset12SessionError6offset(e), _M0MP214newtype_2dstar17sqlite__changeset12SessionError12table__index(e), _M0MP214newtype_2dstar17sqlite__changeset12SessionError13change__index(e), _M0MP214newtype_2dstar17sqlite__changeset12SessionError13column__index(e), _M0MP214newtype_2dstar17sqlite__changeset12SessionError14stream__offset(e));
    } else {
      return e;
    }
  }
  function _M0MP214newtype_2dstar17sqlite__changeset11Changegroup9remaining(self) {
    return _M0MP214newtype_2dstar17sqlite__changeset6Limits11new_2einner(self.limits.max_bytes - self.counts.input_bytes | 0, self.limits.max_columns, self.limits.max_cells - self.counts.input_cells | 0, self.limits.max_tables - self.counts.input_tables | 0);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset11Changegroup10add__batch(self, batch) {
    let _bind$2;
    let _try_err;
    _L: {
      _L$2: {
        const _bind$3 = _M0FP214newtype_2dstar17sqlite__changeset15validate__batch(batch, _M0MP214newtype_2dstar17sqlite__changeset11Changegroup9remaining(self));
        if (_bind$3.$tag === 1) {
          const _ok = _bind$3;
          _bind$2 = _ok._0;
        } else {
          const _err = _bind$3;
          _try_err = _err._0;
          break _L$2;
        }
        break _L;
      }
      return new _M0DTPC16result6ResultGuRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset11Changegroup10cumulative(self, _try_err));
    }
    const _size = _bind$2._0;
    const _cells = _bind$2._1;
    return _M0MP214newtype_2dstar17sqlite__changeset11Changegroup10accumulate(self, batch, _size, _cells);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset11Changegroup12live__tables(self) {
    const tables = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset10GroupTableE([], 0);
    const _it = _M0MPB3Map5iter2GzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(self.tables);
    while (true) {
      const _bind$2 = _M0MPB5Iter24nextGzRP214newtype_2dstar17sqlite__changeset10BranchRowsE(_it);
      if (_bind$2 === undefined) {
        break;
      } else {
        const _Some = _bind$2;
        const _x = _Some;
        const _table = _x._1;
        const _p$3 = _table.rows;
        if (!(_p$3.size === 0)) {
          _M0MPC15array5Array4pushGRPC16string10StringViewE(tables, _table);
        }
        continue;
      }
    }
    return tables;
  }
  function _M0MP214newtype_2dstar17sqlite__changeset11Changegroup11new_2einner(limits) {
    const _bind$2 = [];
    return new _M0TP214newtype_2dstar17sqlite__changeset11Changegroup(limits, _M0MPB3Map3MapGzRP214newtype_2dstar17sqlite__changeset10GroupTableE(new _M0TPB9ArrayViewGUzRP214newtype_2dstar17sqlite__changeset10GroupTableEE(_bind$2, 0, 0), undefined), undefined, _M0MP214newtype_2dstar17sqlite__changeset11Changegroup11new_2einnerN6recordS4846);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset10GroupTable11materialize(self, copy_rows) {
    const _p$3 = self.rows;
    const changes = _M0MPC15array5Array13Array_2einnerGRP214newtype_2dstar17sqlite__changeset6ChangeE(_p$3.size);
    const _it = _M0MPB3Map5iter2GiRP214newtype_2dstar17sqlite__changeset8GroupRowE(self.rows);
    while (true) {
      const _bind$2 = _M0MPB5Iter24nextGiRP214newtype_2dstar17sqlite__changeset8GroupRowE(_it);
      if (_bind$2 === undefined) {
        break;
      } else {
        const _Some = _bind$2;
        const _x = _Some;
        const _row = _x._1;
        _M0FP214newtype_2dstar17sqlite__changeset14append__change(changes, _row.change, _row.replacement, copy_rows);
        continue;
      }
    }
    return new _M0TP214newtype_2dstar17sqlite__changeset5Table(self.raw_name, self.pk, changes);
  }
  function _M0FP214newtype_2dstar17sqlite__changeset17compare__branches(lhs, rhs, policy, limits, materialize) {
    if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset6FormatE(lhs.format, rhs.format)) {
      const _p$3 = _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14FormatMismatch__;
      const _p$4 = undefined;
      const _p$5 = undefined;
      const _p$6 = undefined;
      const _p$7 = undefined;
      return new _M0DTPC16result6ResultGURP214newtype_2dstar17sqlite__changeset14ConflictReportRPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableEERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$3, _p$4, _p$5, _p$6, _p$7, undefined));
    }
    const left_group = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup11new_2einner(limits);
    const _bind$2 = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup10add__batch(left_group, lhs);
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _ok._0;
    } else {
      return _bind$2;
    }
    const right_group = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup11new_2einner(_M0MP214newtype_2dstar17sqlite__changeset11Changegroup9remaining(left_group));
    let _try_err;
    _L: {
      _L$2: {
        const _bind$3 = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup10add__batch(right_group, rhs);
        if (_bind$3.$tag === 1) {
          const _ok = _bind$3;
          _ok._0;
        } else {
          const _err = _bind$3;
          _try_err = _err._0;
          break _L$2;
        }
        break _L;
      }
      return new _M0DTPC16result6ResultGURP214newtype_2dstar17sqlite__changeset14ConflictReportRPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableEERP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_M0MP214newtype_2dstar17sqlite__changeset11Changegroup10cumulative(left_group, _try_err));
    }
    const left = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup12live__tables(left_group);
    const right = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup12live__tables(right_group);
    const report = new _M0TP214newtype_2dstar17sqlite__changeset14ConflictReport(new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset8ConflictE([], 0), new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset8ConflictE([], 0));
    const _bind$3 = [];
    const unseen = _M0MPB3Map3MapGziE(new _M0TPB9ArrayViewGUziEE(_bind$3, 0, 0), undefined);
    const _bind$4 = right.len;
    const _bind$5 = right.buf;
    let _tmp = 0;
    while (true) {
      const j = _tmp;
      if (j < _bind$4) {
        const table = _bind$5[j];
        _M0MPB3Map3setGziE(unseen, _M0FP214newtype_2dstar17sqlite__changeset10fold__name(table.raw_name), j);
        _tmp = j + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const tables = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableE([], 0);
    const _bind$6 = left.len;
    const _bind$7 = left.buf;
    let _tmp$2 = 0;
    while (true) {
      const i = _tmp$2;
      if (i < _bind$6) {
        const table = _bind$7[i];
        const _bind$8 = _M0MPB3Map16remove__and__getGziE(unseen, _M0FP214newtype_2dstar17sqlite__changeset10fold__name(table.raw_name));
        if (_bind$8 === undefined) {
          if (materialize) {
            _M0MPC15array5Array4pushGRPC16string10StringViewE(tables, _M0MP214newtype_2dstar17sqlite__changeset10GroupTable11materialize(table, false));
          }
        } else {
          const _Some = _bind$8;
          const _j = _Some;
          const _tmp$3 = { _0: i, _1: _j };
          if (_j < 0 || _j >= right.len) {
            $panic();
          }
          const merged = _M0MP214newtype_2dstar17sqlite__changeset14ConflictReport12merge__table(report, _tmp$3, table, right.buf[_j], policy, materialize);
          let _tmp$4;
          if (materialize) {
            const _p$3 = merged.changes;
            _tmp$4 = !(_p$3.len === 0);
          } else {
            _tmp$4 = false;
          }
          if (_tmp$4) {
            _M0MPC15array5Array4pushGRPC16string10StringViewE(tables, merged);
          }
        }
        _tmp$2 = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    if (materialize) {
      const _it = _M0MPB3Map5iter2GziE(unseen);
      while (true) {
        const _bind$8 = _M0MPB5Iter24nextGziE(_it);
        if (_bind$8 === undefined) {
          break;
        } else {
          const _Some = _bind$8;
          const _x = _Some;
          const _j = _x._1;
          if (_j < 0 || _j >= right.len) {
            $panic();
          }
          _M0MPC15array5Array4pushGRPC16string10StringViewE(tables, _M0MP214newtype_2dstar17sqlite__changeset10GroupTable11materialize(right.buf[_j], false));
          continue;
        }
      }
    }
    return new _M0DTPC16result6ResultGURP214newtype_2dstar17sqlite__changeset14ConflictReportRPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableEERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok({ _0: report, _1: tables });
  }
  function _M0FP214newtype_2dstar17sqlite__changeset25merge__three__way_2einner(lhs, rhs, policy, limits, on_conflict) {
    const _bind$2 = _M0FP214newtype_2dstar17sqlite__changeset17compare__branches(lhs, rhs, policy, limits, true);
    let _bind$3;
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _bind$3 = _ok._0;
    } else {
      return _bind$2;
    }
    const _report = _bind$3._0;
    const _tables = _bind$3._1;
    const _bind$4 = _report.conflicts;
    const _bind$5 = _bind$4.len;
    const _bind$6 = _bind$4.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$5) {
        const event = _bind$6[_];
        _L: {
          _L$2: {
            _L$3: {
              const _bind$7 = event.kind;
              switch (_bind$7) {
                case 0: {
                  break _L$3;
                }
                case 1: {
                  break _L$3;
                }
                case 2: {
                  break _L$3;
                }
                case 3: {
                  break _L$3;
                }
              }
              break _L$2;
            }
            if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset14ConflictPolicyE(policy, 0)) {
              break _L;
            }
          }
          if (on_conflict === undefined) {
          } else {
            const _Some = on_conflict;
            const _notify = _Some;
            _notify(_report);
          }
          const _p$3 = _M0IP214newtype_2dstar17sqlite__changeset12ConflictKindPB2Eq5equal(event.kind, 4) ? _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode14SchemaMismatch__ : _M0DTP214newtype_2dstar17sqlite__changeset9ErrorCode13MergeConflict__;
          const _p$4 = undefined;
          const _p$5 = event.local_table_index;
          const _p$6 = event.local_change_index;
          const _p$7 = event.column_index;
          return new _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset11MergeResultRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(new _M0DTPC15error5Error64newtype_2dstar_2fsqlite__changeset_2eSessionError_2eSessionError(_p$3, _p$4, _p$5, _p$6, _p$7, undefined));
        }
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPC16result6ResultGRP214newtype_2dstar17sqlite__changeset11MergeResultRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(new _M0TP214newtype_2dstar17sqlite__changeset11MergeResult(_M0MP214newtype_2dstar17sqlite__changeset5Batch3new(lhs.format, _tables), _report));
  }
  function _M0MP214newtype_2dstar17sqlite__changeset11Changegroup8snapshot(self, copy_rows) {
    const _tmp = _M0MPC16option6Option10unwrap__orGRP214newtype_2dstar17sqlite__changeset6FormatE(self.format, 0);
    const _p$3 = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup12live__tables(self);
    const _p$4 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(_p$3.len);
    const _p$5 = _p$3.len;
    const _p$6 = _p$3.buf;
    let _tmp$2 = 0;
    while (true) {
      const _p$7 = _tmp$2;
      if (_p$7 < _p$5) {
        const _p$8 = _p$6[_p$7];
        const _p$9 = _M0MP214newtype_2dstar17sqlite__changeset10GroupTable11materialize(_p$8, copy_rows);
        _p$4.buf[_p$7] = _p$9;
        _tmp$2 = _p$7 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return _M0MP214newtype_2dstar17sqlite__changeset5Batch3new(_tmp, _p$4);
  }
  function _M0MP214newtype_2dstar17sqlite__changeset11Changegroup6output(self) {
    return _M0MP214newtype_2dstar17sqlite__changeset11Changegroup8snapshot(self, true);
  }
  function _M0FP214newtype_2dstar9inspector6budget(inputs) {
    return _M0MP214newtype_2dstar17sqlite__changeset6Limits11new_2einner(Math.imul(65536, inputs) | 0, 64, Math.imul(2048, inputs) | 0, Math.imul(32, inputs) | 0);
  }
  function _M0FP214newtype_2dstar9inspector4cell(value) {
    switch (value.$tag) {
      case 0: {
        return _M0DTPC14json4Json4Null__;
      }
      case 1: {
        const _p$3 = "NULL";
        return new _M0DTPC14json4Json6String(_p$3);
      }
      case 2: {
        const _Integer = value;
        const _n = _Integer._0;
        const _p$4 = _M0MPC15int645Int6418to__string_2einner(_n, 10);
        return new _M0DTPC14json4Json6String(_p$4);
      }
      case 3: {
        const _RealBits = value;
        const _bits = _RealBits._0;
        const real = $i64_reinterpret_f64(_bits);
        if (BigInt.asUintN(64, _bits) === BigInt.asUintN(64, 9223372036854775808n)) {
          const _p$5 = "REAL -0.0";
          return new _M0DTPC14json4Json6String(_p$5);
        } else {
          if (real !== real) {
            const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
            const _p$5 = "REAL NaN (0x";
            _string_builder.val = `${_string_builder.val}${_p$5}`;
            _M0MPB13StringBuilder13write__objectGsE(_string_builder, _M0MPC16uint646UInt6418to__string_2einner(_bits, 16));
            const _p$6 = ")";
            _string_builder.val = `${_string_builder.val}${_p$6}`;
            const _p$7 = _string_builder.val;
            return new _M0DTPC14json4Json6String(_p$7);
          } else {
            const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
            const _p$5 = "REAL ";
            _string_builder.val = `${_string_builder.val}${_p$5}`;
            _M0MPB13StringBuilder13write__objectGdE(_string_builder, real);
            const _p$6 = _string_builder.val;
            return new _M0DTPC14json4Json6String(_p$6);
          }
        }
      }
      case 5: {
        const _Blob = value;
        const _bytes = _Blob._0;
        const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
        const _p$5 = "x'";
        _string_builder.val = `${_string_builder.val}${_p$5}`;
        _M0MPB13StringBuilder13write__objectGsE(_string_builder, _M0FPC28encoding3hex6encode(_bytes));
        const _p$6 = "'";
        _string_builder.val = `${_string_builder.val}${_p$6}`;
        const _p$7 = _string_builder.val;
        return new _M0DTPC14json4Json6String(_p$7);
      }
      default: {
        const _Text = value;
        const _bytes$2 = _Text._0;
        const _bind$2 = _M0MP214newtype_2dstar17sqlite__changeset4Cell10as__string(value);
        if (_bind$2 === undefined) {
          const _string_builder$2 = _M0MPB13StringBuilder21StringBuilder_2einner(8);
          const _p$8 = "TEXT x'";
          _string_builder$2.val = `${_string_builder$2.val}${_p$8}`;
          _M0MPB13StringBuilder13write__objectGsE(_string_builder$2, _M0FPC28encoding3hex6encode(_bytes$2));
          const _p$9 = "'";
          _string_builder$2.val = `${_string_builder$2.val}${_p$9}`;
          const _p$10 = _string_builder$2.val;
          return new _M0DTPC14json4Json6String(_p$10);
        } else {
          const _Some = _bind$2;
          const _text = _Some;
          const _p$8 = _M0MPC14json4Json17stringify_2einner(new _M0DTPC14json4Json6String(_text), false, 0, undefined);
          return new _M0DTPC14json4Json6String(_p$8);
        }
      }
    }
  }
  function _M0FP214newtype_2dstar9inspector11replacement(table, before, i) {
    if ((i + 1 | 0) < table.changes.len) {
      const _bind$2 = table.changes;
      const _bind$3 = i + 1 | 0;
      if (_bind$3 < 0 || _bind$3 >= _bind$2.len) {
        $panic();
      }
      const _bind$4 = _bind$2.buf[_bind$3].op;
      if (_bind$4.$tag === 0) {
        const _Insert = _bind$4;
        const _after = _Insert._0;
        let changed = false;
        const _bind$5 = _M0MP214newtype_2dstar17sqlite__changeset5Table11pk__columns(table);
        const _bind$6 = _bind$5.len;
        const _bind$7 = _bind$5.buf;
        let _tmp = 0;
        while (true) {
          const _ = _tmp;
          if (_ < _bind$6) {
            const col = _bind$7[_];
            if (col < 0 || col >= before.len) {
              $panic();
            }
            const _tmp$2 = before.buf[col];
            if (col < 0 || col >= _after.len) {
              $panic();
            }
            if (_M0MP214newtype_2dstar17sqlite__changeset4Cell16compare__storage(_tmp$2, _after.buf[col]) !== 0) {
              return false;
            }
            if (col < 0 || col >= before.len) {
              $panic();
            }
            const _tmp$3 = before.buf[col];
            if (col < 0 || col >= _after.len) {
              $panic();
            }
            if (_M0IP016_24default__implPB2Eq10not__equalGRP214newtype_2dstar17sqlite__changeset4CellE(_tmp$3, _after.buf[col])) {
              changed = true;
            }
            _tmp = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        return changed;
      } else {
        return false;
      }
    } else {
      return false;
    }
  }
  function _M0FP214newtype_2dstar9inspector3row(table, i, change) {
    let op;
    let before;
    let after;
    _L: {
      const _bind$2 = change.op;
      switch (_bind$2.$tag) {
        case 0: {
          const _Insert = _bind$2;
          const _values = _Insert._0;
          op = "INSERT";
          before = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset4CellE([], 0);
          after = _values;
          break _L;
        }
        case 1: {
          const _Delete = _bind$2;
          const _values$2 = _Delete._0;
          op = "DELETE";
          before = _values$2;
          after = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset4CellE([], 0);
          break _L;
        }
        case 2: {
          const _Update = _bind$2;
          const _old = _Update._0;
          const _new = _Update._1;
          op = "UPDATE";
          before = _old;
          after = _new;
          break _L;
        }
        case 4: {
          const _PatchUpdate = _bind$2;
          const _values$3 = _PatchUpdate._0;
          op = "UPDATE";
          before = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset4CellE([], 0);
          after = _values$3;
          break _L;
        }
        default: {
          const _PatchDelete = _bind$2;
          const _keys = _PatchDelete._0;
          const values = _M0MPC15array5Array4makeGRP214newtype_2dstar17sqlite__changeset4CellE(table.pk.length, _M0DTP214newtype_2dstar17sqlite__changeset4Cell9Undefined__);
          const _bind$3 = _M0MP214newtype_2dstar17sqlite__changeset5Table11pk__columns(table);
          const _bind$4 = _bind$3.len;
          const _bind$5 = _bind$3.buf;
          let _tmp = 0;
          while (true) {
            const i$2 = _tmp;
            if (i$2 < _bind$4) {
              const col = _bind$5[i$2];
              if (i$2 < 0 || i$2 >= _keys.len) {
                $panic();
              }
              const _bind$6 = _keys.buf[i$2];
              if (col < 0 || col >= values.len) {
                $panic();
              }
              values.buf[col] = _bind$6;
              _tmp = i$2 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          op = "DELETE";
          before = values;
          after = new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset4CellE([], 0);
          break _L;
        }
      }
    }
    const _bind$2 = change.op;
    let deleted;
    switch (_bind$2.$tag) {
      case 1: {
        deleted = true;
        break;
      }
      case 3: {
        deleted = true;
        break;
      }
      default: {
        deleted = false;
      }
    }
    const _tmp = { _0: "op", _1: new _M0DTPC14json4Json6String(op) };
    const _tmp$2 = { _0: "replacement", _1: _M0IPC14bool4BoolPC14json6ToJson8to__json(deleted && _M0FP214newtype_2dstar9inspector11replacement(table, before, i)) };
    const _tmp$3 = { _0: "indirect", _1: _M0IPC14bool4BoolPC14json6ToJson8to__json(change.indirect) };
    const _p$3 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(before.len);
    const _p$4 = before.len;
    const _p$5 = before.buf;
    let _tmp$4 = 0;
    while (true) {
      const _p$6 = _tmp$4;
      if (_p$6 < _p$4) {
        const _p$7 = _p$5[_p$6];
        const _p$8 = _M0FP214newtype_2dstar9inspector4cell(_p$7);
        _p$3.buf[_p$6] = _p$8;
        _tmp$4 = _p$6 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _tmp$5 = { _0: "before", _1: _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRPC14json4JsonE(_p$3) };
    const _p$6 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(after.len);
    const _p$7 = after.len;
    const _p$8 = after.buf;
    let _tmp$6 = 0;
    while (true) {
      const _p$9 = _tmp$6;
      if (_p$9 < _p$7) {
        const _p$10 = _p$8[_p$9];
        const _p$11 = _M0FP214newtype_2dstar9inspector4cell(_p$10);
        _p$6.buf[_p$9] = _p$11;
        _tmp$6 = _p$9 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _bind$3 = [_tmp, _tmp$2, _tmp$3, _tmp$5, { _0: "after", _1: _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRPC14json4JsonE(_p$6) }];
    const _p$9 = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind$3, 0, 5), undefined);
    return new _M0DTPC14json4Json6Object(_p$9);
  }
  function _M0FP214newtype_2dstar9inspector6tables(batch) {
    const _p$3 = batch.tables;
    const _p$4 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(_p$3.len);
    const _p$5 = _p$3.len;
    const _p$6 = _p$3.buf;
    let _tmp = 0;
    while (true) {
      const _p$7 = _tmp;
      if (_p$7 < _p$5) {
        const _p$8 = _p$6[_p$7];
        const _p$9 = _M0MP214newtype_2dstar17sqlite__changeset5Table10name__utf8(_p$8);
        let _p$10;
        if (_p$9 === undefined) {
          const _p$11 = _M0MPB13StringBuilder21StringBuilder_2einner(8);
          const _p$12 = "x'";
          _p$11.val = `${_p$11.val}${_p$12}`;
          const _p$13 = _p$8.raw_name;
          _M0MPB13StringBuilder13write__objectGsE(_p$11, _M0FPC28encoding3hex6encode(new _M0TPC15bytes9BytesView(_p$13, 0, _p$13.length)));
          const _p$14 = "'";
          _p$11.val = `${_p$11.val}${_p$14}`;
          _p$10 = _p$11.val;
        } else {
          const _p$11 = _p$9;
          const _p$12 = _p$11;
          _p$10 = _M0MPC14json4Json17stringify_2einner(new _M0DTPC14json4Json6String(_p$12), false, 0, undefined);
        }
        const _tmp$2 = { _0: "name", _1: new _M0DTPC14json4Json6String(_p$10) };
        const _p$11 = _M0MPC15bytes5Bytes9to__array(_p$8.pk);
        const _p$12 = _M0MPC15array5Array20unsafe__make__uninitGiE(_p$11.len);
        const _p$13 = _p$11.len;
        const _p$14 = _p$11.buf;
        let _tmp$3 = 0;
        while (true) {
          const _p$15 = _tmp$3;
          if (_p$15 < _p$13) {
            const _p$16 = _p$14[_p$15];
            const _p$17 = _p$16;
            _p$12.buf[_p$15] = _p$17;
            _tmp$3 = _p$15 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const _tmp$4 = { _0: "pk", _1: _M0IPC15array5ArrayPC14json6ToJson8to__jsonGiE(_p$12) };
        const _p$15 = _p$8.changes;
        let _tmp$5;
        let _p$16;
        _L: {
          _L$2: {
            if (_p$15.len === 0) {
              _p$16 = new _M0TPB5ArrayGRPC14json4JsonE([], 0);
              break _L$2;
            }
            const _p$17 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(_p$15.len);
            const _p$18 = _p$15.len;
            const _p$19 = _p$15.buf;
            let _tmp$6 = 0;
            while (true) {
              const _p$20 = _tmp$6;
              if (_p$20 < _p$18) {
                const _p$21 = _p$19[_p$20];
                const _p$22 = _M0FP214newtype_2dstar9inspector3row(_p$8, _p$20, _p$21);
                _p$17.buf[_p$20] = _p$22;
                _tmp$6 = _p$20 + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            _tmp$5 = _p$17;
            break _L;
          }
          _tmp$5 = _p$16;
        }
        const _p$17 = [_tmp$2, _tmp$4, { _0: "rows", _1: _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRPC14json4JsonE(_tmp$5) }];
        const _p$18 = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_p$17, 0, 3), undefined);
        const _p$19 = new _M0DTPC14json4Json6Object(_p$18);
        _p$4.buf[_p$7] = _p$19;
        _tmp = _p$7 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return _p$4;
  }
  function _M0FP214newtype_2dstar9inspector7warning(item) {
    const text = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    _M0MPB13StringBuilder13write__objectGRP214newtype_2dstar17sqlite__changeset8LintCodeE(_string_builder, item.code);
    const _p$3 = " · group ";
    _string_builder.val = `${_string_builder.val}${_p$3}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, item.table_index);
    const _p$4 = _string_builder.val;
    text.val = `${text.val}${_p$4}`;
    const _bind$2 = item.change_index;
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const _i = _Some;
      const _string_builder$2 = _M0MPB13StringBuilder21StringBuilder_2einner(8);
      const _p$5 = " · row ";
      _string_builder$2.val = `${_string_builder$2.val}${_p$5}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder$2, _i);
      const _p$6 = _string_builder$2.val;
      text.val = `${text.val}${_p$6}`;
    }
    const _bind$3 = item.column_index;
    if (_bind$3 === undefined) {
    } else {
      const _Some = _bind$3;
      const _i = _Some;
      const _string_builder$2 = _M0MPB13StringBuilder21StringBuilder_2einner(8);
      const _p$5 = " · C";
      _string_builder$2.val = `${_string_builder$2.val}${_p$5}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder$2, _i);
      const _p$6 = _string_builder$2.val;
      text.val = `${text.val}${_p$6}`;
    }
    const _bind$4 = item.offset;
    if (_bind$4 === undefined) {
    } else {
      const _Some = _bind$4;
      const _i = _Some;
      const _string_builder$2 = _M0MPB13StringBuilder21StringBuilder_2einner(8);
      const _p$5 = " · byte ";
      _string_builder$2.val = `${_string_builder$2.val}${_p$5}`;
      _M0MPB13StringBuilder13write__objectGiE(_string_builder$2, _i);
      const _p$6 = _string_builder$2.val;
      text.val = `${text.val}${_p$6}`;
    }
    return text.val;
  }
  function _M0FP214newtype_2dstar9inspector15preview_2einner(bytes, empty_format) {
    const limits = _M0FP214newtype_2dstar9inspector6budget(1);
    const _bind$2 = _M0FP214newtype_2dstar17sqlite__changeset9summarize(new _M0TPC15bytes9BytesView(bytes, 0, bytes.length), undefined, undefined, limits);
    let s;
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      s = _ok._0;
    } else {
      return _bind$2;
    }
    if (s.changes > 128) {
      return new _M0DTPC16result6ResultGOURP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset7SummaryERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(undefined);
    }
    let batch;
    if (bytes.length === 0) {
      batch = _M0MP214newtype_2dstar17sqlite__changeset5Batch3new(empty_format, new _M0TPB5ArrayGRP214newtype_2dstar17sqlite__changeset5TableE([], 0));
    } else {
      const _bind$3 = _M0FP214newtype_2dstar17sqlite__changeset6decode(new _M0TPC15bytes9BytesView(bytes, 0, bytes.length), undefined, undefined, limits);
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        batch = _ok._0;
      } else {
        return _bind$3;
      }
    }
    return new _M0DTPC16result6ResultGOURP214newtype_2dstar17sqlite__changeset5BatchRP214newtype_2dstar17sqlite__changeset7SummaryERP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok({ _0: batch, _1: s });
  }
  function _M0FP214newtype_2dstar9inspector7preview(bytes, empty_format$46$opt) {
    let empty_format;
    if (empty_format$46$opt === undefined) {
      empty_format = 0;
    } else {
      const _Some = empty_format$46$opt;
      empty_format = _Some;
    }
    return _M0FP214newtype_2dstar9inspector15preview_2einner(bytes, empty_format);
  }
  function _M0FP214newtype_2dstar9inspector14inspect__bytes(bytes) {
    const _bind$2 = _M0FP214newtype_2dstar9inspector7preview(bytes, undefined);
    let _bind$3;
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _bind$3 = _ok._0;
    } else {
      return _bind$2;
    }
    if (_bind$3 === undefined) {
      return new _M0DTPC16result6ResultGRPC14json4JsonRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(_M0FP214newtype_2dstar9inspector9too__many);
    } else {
      const _Some = _bind$3;
      const _x = _Some;
      const _batch = _x._0;
      const _s = _x._1;
      const _bind$4 = _batch.format;
      let patch;
      if (_bind$4 === 0) {
        const _bind$5 = _M0MP214newtype_2dstar17sqlite__changeset5Batch12to__patchset(_batch);
        let _tmp;
        if (_bind$5.$tag === 1) {
          const _ok = _bind$5;
          _tmp = _ok._0;
        } else {
          return _bind$5;
        }
        const _bind$6 = _M0MP214newtype_2dstar17sqlite__changeset5Batch6encode(_tmp);
        let _bind$7;
        if (_bind$6.$tag === 1) {
          const _ok = _bind$6;
          _bind$7 = _ok._0;
        } else {
          return _bind$6;
        }
        const _p$3 = _M0FPC28encoding3hex6encode(new _M0TPC15bytes9BytesView(_bind$7, 0, _bind$7.length));
        patch = new _M0DTPC14json4Json6String(_p$3);
      } else {
        patch = _M0DTPC14json4Json4Null__;
      }
      const _tmp = { _0: "tables", _1: _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRPC14json4JsonE(_M0FP214newtype_2dstar9inspector6tables(_batch)) };
      const _tmp$2 = { _0: "changes", _1: _M0IPC13int3IntPC14json6ToJson8to__json(_s.changes) };
      const _tmp$3 = { _0: "inserts", _1: _M0IPC13int3IntPC14json6ToJson8to__json(_s.inserts) };
      const _tmp$4 = { _0: "deletes", _1: _M0IPC13int3IntPC14json6ToJson8to__json(_s.deletes) };
      const _tmp$5 = { _0: "updates", _1: _M0IPC13int3IntPC14json6ToJson8to__json(_s.updates) };
      const _tmp$6 = { _0: "indirect", _1: _M0IPC13int3IntPC14json6ToJson8to__json(_s.indirect) };
      const _tmp$7 = { _0: "bytes", _1: _M0IPC13int3IntPC14json6ToJson8to__json(_s.wire_bytes) };
      const _tmp$8 = { _0: "patchBytes", _1: _M0IPC13int3IntPC14json6ToJson8to__json(_s.patch_bytes) };
      const _tmp$9 = { _0: "dropped", _1: _M0IPC13int3IntPC14json6ToJson8to__json(_s.dropped_old_values) };
      const _tmp$10 = { _0: "patch", _1: patch };
      const _p$3 = _M0MP214newtype_2dstar17sqlite__changeset5Batch4lint(_batch);
      const _p$4 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(_p$3.len);
      const _p$5 = _p$3.len;
      const _p$6 = _p$3.buf;
      let _tmp$11 = 0;
      while (true) {
        const _p$7 = _tmp$11;
        if (_p$7 < _p$5) {
          const _p$8 = _p$6[_p$7];
          const _p$9 = _M0FP214newtype_2dstar9inspector7warning(_p$8);
          _p$4.buf[_p$7] = _p$9;
          _tmp$11 = _p$7 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _bind$5 = [_tmp, _tmp$2, _tmp$3, _tmp$4, _tmp$5, _tmp$6, _tmp$7, _tmp$8, _tmp$9, _tmp$10, { _0: "warnings", _1: _M0IPC15array5ArrayPC14json6ToJson8to__jsonGsE(_p$4) }];
      const _p$7 = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind$5, 0, 11), undefined);
      return new _M0DTPC16result6ResultGRPC14json4JsonRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(new _M0DTPC14json4Json6Object(_p$7));
    }
  }
  function _M0FP214newtype_2dstar9inspector16inspect__session(bytes) {
    let response;
    let _try_err;
    _L: {
      _L$2: {
        const _bind$2 = _M0FP214newtype_2dstar9inspector14inspect__bytes(bytes);
        if (_bind$2.$tag === 1) {
          const _ok = _bind$2;
          response = _ok._0;
        } else {
          const _err = _bind$2;
          _try_err = _err._0;
          break _L$2;
        }
        break _L;
      }
      const _p$3 = _M0IP016_24default__implPB4Show10to__stringGRP214newtype_2dstar17sqlite__changeset12SessionErrorE(_try_err);
      const _bind$2 = [{ _0: "error", _1: new _M0DTPC14json4Json6String(_p$3) }];
      const _p$4 = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind$2, 0, 1), undefined);
      response = new _M0DTPC14json4Json6Object(_p$4);
    }
    return _M0MPC14json4Json17stringify_2einner(response, false, 0, undefined);
  }
  function _M0FP214newtype_2dstar9inspector5index(value) {
    if (value === undefined) {
      return _M0DTPC14json4Json4Null__;
    } else {
      const _Some = value;
      const _n = _Some;
      return _M0MPC14json4Json4JsonGiE(_n);
    }
  }
  function _M0FP214newtype_2dstar9inspector8decision(item) {
    const _p$3 = _M0IP016_24default__implPB4Show10to__stringGRP214newtype_2dstar17sqlite__changeset12ConflictKindE(item.kind);
    const _bind$2 = [{ _0: "kind", _1: new _M0DTPC14json4Json6String(_p$3) }, { _0: "localTable", _1: _M0IPC13int3IntPC14json6ToJson8to__json(item.local_table_index) }, { _0: "remoteTable", _1: _M0IPC13int3IntPC14json6ToJson8to__json(item.remote_table_index) }, { _0: "localRow", _1: _M0FP214newtype_2dstar9inspector5index(item.local_change_index) }, { _0: "remoteRow", _1: _M0FP214newtype_2dstar9inspector5index(item.remote_change_index) }, { _0: "column", _1: _M0FP214newtype_2dstar9inspector5index(item.column_index) }];
    const _p$4 = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind$2, 0, 6), undefined);
    return new _M0DTPC14json4Json6Object(_p$4);
  }
  function _M0FP214newtype_2dstar9inspector6output(batch) {
    let _tmp;
    if (_M0IP214newtype_2dstar17sqlite__changeset6FormatPB2Eq5equal(batch.format, 0)) {
      const _p$3 = "changeset";
      _tmp = new _M0DTPC14json4Json6String(_p$3);
    } else {
      const _p$3 = "patchset";
      _tmp = new _M0DTPC14json4Json6String(_p$3);
    }
    const _tmp$2 = { _0: "format", _1: _tmp };
    const _tmp$3 = { _0: "tables", _1: _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRPC14json4JsonE(_M0FP214newtype_2dstar9inspector6tables(batch)) };
    const _bind$2 = _M0MP214newtype_2dstar17sqlite__changeset5Batch6encode(batch);
    let _bind$3;
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _bind$3 = _ok._0;
    } else {
      return _bind$2;
    }
    const _p$3 = _M0FPC28encoding3hex6encode(new _M0TPC15bytes9BytesView(_bind$3, 0, _bind$3.length));
    const _bind$4 = [_tmp$2, _tmp$3, { _0: "hex", _1: new _M0DTPC14json4Json6String(_p$3) }];
    const _p$4 = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind$4, 0, 3), undefined);
    return new _M0DTPC16result6ResultGRPC14json4JsonRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(new _M0DTPC14json4Json6Object(_p$4));
  }
  function _M0FP214newtype_2dstar9inspector7combine(first, second, mode) {
    const empty_format = _M0MPC16option6Option10unwrap__orGRP214newtype_2dstar17sqlite__changeset6FormatE(_M0FP214newtype_2dstar17sqlite__changeset14detect__format(new _M0TPC15bytes9BytesView(second, 0, second.length)), 0);
    const _bind$2 = _M0FP214newtype_2dstar9inspector15preview_2einner(first, empty_format);
    let _bind$3;
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _bind$3 = _ok._0;
    } else {
      return _bind$2;
    }
    if (_bind$3 === undefined) {
      return new _M0DTPC16result6ResultGRPC14json4JsonRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(_M0FP214newtype_2dstar9inspector9too__many);
    } else {
      const _Some = _bind$3;
      const _x = _Some;
      const _ours = _x._0;
      const _bind$4 = _M0FP214newtype_2dstar9inspector15preview_2einner(second, _ours.format);
      let _bind$5;
      if (_bind$4.$tag === 1) {
        const _ok = _bind$4;
        _bind$5 = _ok._0;
      } else {
        return _bind$4;
      }
      if (_bind$5 === undefined) {
        return new _M0DTPC16result6ResultGRPC14json4JsonRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(_M0FP214newtype_2dstar9inspector9too__many);
      } else {
        const _Some$2 = _bind$5;
        const _x$2 = _Some$2;
        const _remote = _x$2._0;
        const limits = _M0FP214newtype_2dstar9inspector6budget(2);
        const left = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup11new_2einner(limits);
        const _bind$6 = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup10add__batch(left, _ours);
        if (_bind$6.$tag === 1) {
          const _ok = _bind$6;
          _ok._0;
        } else {
          return _bind$6;
        }
        if (mode === "sequence") {
          const _bind$7 = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup10add__batch(left, _remote);
          if (_bind$7.$tag === 1) {
            const _ok = _bind$7;
            _ok._0;
          } else {
            return _bind$7;
          }
          const _bind$8 = _M0FP214newtype_2dstar9inspector6output(_M0MP214newtype_2dstar17sqlite__changeset11Changegroup6output(left));
          let _tmp;
          if (_bind$8.$tag === 1) {
            const _ok = _bind$8;
            _tmp = _ok._0;
          } else {
            return _bind$8;
          }
          const _bind$9 = [{ _0: "result", _1: _tmp }];
          const _p$3 = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind$9, 0, 1), undefined);
          return new _M0DTPC16result6ResultGRPC14json4JsonRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(new _M0DTPC14json4Json6Object(_p$3));
        }
        let policy;
        switch (mode) {
          case "local": {
            policy = 1;
            break;
          }
          case "remote": {
            policy = 2;
            break;
          }
          default: {
            policy = 0;
          }
        }
        const right = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup11new_2einner(limits);
        const _bind$7 = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup10add__batch(right, _remote);
        if (_bind$7.$tag === 1) {
          const _ok = _bind$7;
          _ok._0;
        } else {
          return _bind$7;
        }
        const lhs = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup6output(left);
        const rhs = _M0MP214newtype_2dstar17sqlite__changeset11Changegroup6output(right);
        const blocked = new _M0TPB8MutLocalGORP214newtype_2dstar17sqlite__changeset14ConflictReportE(undefined);
        const on_conflict = (report) => {
          blocked.val = report;
        };
        let report;
        let result;
        _L: {
          let _try_err;
          _L$2: {
            const _bind$8 = _M0FP214newtype_2dstar17sqlite__changeset25merge__three__way_2einner(lhs, rhs, policy, limits, on_conflict);
            let merged;
            if (_bind$8.$tag === 1) {
              const _ok = _bind$8;
              merged = _ok._0;
            } else {
              const _err = _bind$8;
              _try_err = _err._0;
              break _L$2;
            }
            const _tmp = merged.report;
            const _bind$9 = _M0FP214newtype_2dstar9inspector6output(merged.batch);
            let _tmp$2;
            if (_bind$9.$tag === 1) {
              const _ok = _bind$9;
              _tmp$2 = _ok._0;
            } else {
              const _err = _bind$9;
              _try_err = _err._0;
              break _L$2;
            }
            report = _tmp;
            result = _tmp$2;
            break _L;
          }
          const _bind$8 = blocked.val;
          if (_bind$8 === undefined) {
            return new _M0DTPC16result6ResultGRPC14json4JsonRP214newtype_2dstar17sqlite__changeset12SessionErrorE3Err(_try_err);
          } else {
            const _Some$3 = _bind$8;
            const _report = _Some$3;
            const _p$3 = _M0IP016_24default__implPB4Show10to__stringGRP214newtype_2dstar17sqlite__changeset12SessionErrorE(_try_err);
            const _bind$9 = [{ _0: "error", _1: new _M0DTPC14json4Json6String(_p$3) }];
            const _p$4 = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind$9, 0, 1), undefined);
            report = _report;
            result = new _M0DTPC14json4Json6Object(_p$4);
            break _L;
          }
        }
        const _tmp = { _0: "local", _1: _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRPC14json4JsonE(_M0FP214newtype_2dstar9inspector6tables(lhs)) };
        const _tmp$2 = { _0: "remote", _1: _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRPC14json4JsonE(_M0FP214newtype_2dstar9inspector6tables(rhs)) };
        const _p$3 = report.conflicts;
        const _p$4 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(_p$3.len);
        const _p$5 = _p$3.len;
        const _p$6 = _p$3.buf;
        let _tmp$3 = 0;
        while (true) {
          const _p$7 = _tmp$3;
          if (_p$7 < _p$5) {
            const _p$8 = _p$6[_p$7];
            const _p$9 = _M0FP214newtype_2dstar9inspector8decision(_p$8);
            _p$4.buf[_p$7] = _p$9;
            _tmp$3 = _p$7 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const _tmp$4 = { _0: "conflicts", _1: _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRPC14json4JsonE(_p$4) };
        const _p$7 = report.resolved;
        const _p$8 = _M0MPC15array5Array20unsafe__make__uninitGRPC15debug13ContentParensE(_p$7.len);
        const _p$9 = _p$7.len;
        const _p$10 = _p$7.buf;
        let _tmp$5 = 0;
        while (true) {
          const _p$11 = _tmp$5;
          if (_p$11 < _p$9) {
            const _p$12 = _p$10[_p$11];
            const _p$13 = _M0FP214newtype_2dstar9inspector8decision(_p$12);
            _p$8.buf[_p$11] = _p$13;
            _tmp$5 = _p$11 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const _bind$8 = [_tmp, _tmp$2, _tmp$4, { _0: "resolved", _1: _M0IPC15array5ArrayPC14json6ToJson8to__jsonGRPC14json4JsonE(_p$8) }, { _0: "result", _1: result }];
        const _p$11 = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind$8, 0, 5), undefined);
        return new _M0DTPC16result6ResultGRPC14json4JsonRP214newtype_2dstar17sqlite__changeset12SessionErrorE2Ok(new _M0DTPC14json4Json6Object(_p$11));
      }
    }
  }
  function _M0FP214newtype_2dstar9inspector17combine__sessions(first, second, mode) {
    let response;
    let _try_err;
    _L: {
      _L$2: {
        const _bind$2 = _M0FP214newtype_2dstar9inspector7combine(first, second, mode);
        if (_bind$2.$tag === 1) {
          const _ok = _bind$2;
          response = _ok._0;
        } else {
          const _err = _bind$2;
          _try_err = _err._0;
          break _L$2;
        }
        break _L;
      }
      const _p$3 = _M0IP016_24default__implPB4Show10to__stringGRP214newtype_2dstar17sqlite__changeset12SessionErrorE(_try_err);
      const _bind$2 = [{ _0: "error", _1: new _M0DTPC14json4Json6String(_p$3) }];
      const _p$4 = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind$2, 0, 1), undefined);
      response = new _M0DTPC14json4Json6Object(_p$4);
    }
    return _M0MPC14json4Json17stringify_2einner(response, false, 0, undefined);
  }
  globalThis.inspectSession = _M0FP214newtype_2dstar9inspector16inspect__session;
  globalThis.combineSessions = _M0FP214newtype_2dstar9inspector17combine__sessions;
})();

globalThis.inspectorExamples = {"sqlite":"3.53.4","samples":{"inspect":[["Notes · mixed operations","5404010000006e6f74657300090001000000000000000c030741726368697665010000000000000003051700010000000000000007030544726166740100000000000000010000030b4669656c642067756964650100000000000000020012000100000000000000120305496e6465780504013f"],["Labels · composite key (P)","50030201006c6162656c730009000304776f726b0100000000000000071700030674726176656c010000000000000007024004000000000000"],["Single update · 27 bytes","540301000074001700010000000000000001030141000003014200"],["Single update · 22 bytes (P)","50030100007400170001000000000000000103014200"]],"sequence":[["Two updates → one row","5404010000006e6f74657300170001000000000000000703054472616674000000030b4669656c642067756964650000","5404010000006e6f746573001700010000000000000007030b4669656c64206775696465000000030541746c61730000"],["Insert + delete → no changes","5404010000006e6f74657300120001000000000000001e030954656d706f726172790505","5404010000006e6f74657300090001000000000000001e030954656d706f726172790505"]],"merge":[["Same column · conflict","5404010000006e6f746573001700010000000000000007030544726166740100000000000000010000030b4669656c6420677569646501000000000000000200","5404010000006e6f7465730017000100000000000000070305447261667400040200ff00030541746c61730004024c45"],["Different columns · automatic","5404010000006e6f74657300170001000000000000000703054472616674000000030b4669656c642067756964650000","5404010000006e6f7465730017000100000000000000070001000000000000000100000001000000000000000200"],["Update vs. delete","5404010000006e6f74657300170001000000000000000703054472616674000000030b4669656c642067756964650000","5404010000006e6f74657300090001000000000000000703054472616674010000000000000001040200ff"],["Same update · agreement","5404010000006e6f74657300170001000000000000000703054472616674000000030b4669656c642067756964650000","5404010000006e6f74657300170001000000000000000703054472616674000000030b4669656c642067756964650000"]]}};
