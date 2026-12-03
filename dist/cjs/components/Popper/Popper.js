"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault").default;
var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.Popper = void 0;
var _jsxRuntime = require("../../lib/jsxRuntime");
var _extends2 = _interopRequireDefault(require("@babel/runtime/helpers/extends"));
var _objectSpread2 = _interopRequireDefault(require("@babel/runtime/helpers/objectSpread2"));
var _toConsumableArray2 = _interopRequireDefault(require("@babel/runtime/helpers/toConsumableArray"));
var _slicedToArray2 = _interopRequireDefault(require("@babel/runtime/helpers/slicedToArray"));
var _objectWithoutProperties2 = _interopRequireDefault(require("@babel/runtime/helpers/objectWithoutProperties"));
var React = _interopRequireWildcard(require("react"));
var _reactPopper = require("react-popper");
var _core = require("@popperjs/core");
var _AppRootPortal = require("../AppRoot/AppRootPortal");
var _PopperArrow = require("../PopperArrow/PopperArrow");
var _usePlatform = require("../../hooks/usePlatform");
var _getClassName = require("../../helpers/getClassName");
var _useExternRef = require("../../hooks/useExternRef");
var _useIsomorphicLayoutEffect = require("../../lib/useIsomorphicLayoutEffect");
var _excluded = ["targetRef", "children", "getRef", "forcePlacement", "placement", "onPlacementChange", "arrow", "arrowClassName", "sameWidth", "offsetDistance", "offsetSkidding", "forcePortal", "style", "customModifiers", "renderContent"];
var ARROW_PADDING = 8;
var ARROW_WIDTH = 20;
var ARROW_HEIGHT = 8;

/**
 * Поппер у края экрана сдвигается внутрь, с отступом от края: подсказка у кнопки справа не уходит за экран.
 * Стрелка остаётся у якоря (модификатор arrow)
 */
var preventOverflowModifier = {
  name: "preventOverflow",
  options: {
    padding: 8
  }
};
var flipModifier = {
  name: "flip"
};
var MAX_SIZE_PADDING = 8;

/**
 * Считает, сколько высоты доступно попперу до края viewport с учётом итогового placement
 * @see https://github.com/atomiks/popper.js-max-size-modifier
 */
var maxSizeModifier = {
  name: "maxSize",
  enabled: true,
  phase: "main",
  requiresIfExists: ["offset", "preventOverflow", "flip"],
  fn: function fn(_ref) {
    var state = _ref.state,
      name = _ref.name;
    var overflow = (0, _core.detectOverflow)(state, {
      padding: MAX_SIZE_PADDING
    });
    var _ref2 = state.modifiersData.preventOverflow || {},
      _ref2$y = _ref2.y,
      y = _ref2$y === void 0 ? 0 : _ref2$y;
    var side = state.placement.startsWith("top") ? "top" : "bottom";
    state.modifiersData[name] = {
      height: state.rects.popper.height - overflow[side] - y
    };
  }
};

/**
 * Отдаёт доступную высоту содержимому поппера через CSS-переменную: сам поппер не ограничивается,
 * решение об ужатии принимает контент (например, список CustomSelectDropdown)
 */
var applyMaxSizeModifier = {
  name: "applyMaxSize",
  enabled: true,
  phase: "beforeWrite",
  requires: ["maxSize"],
  fn: function fn(_ref3) {
    var state = _ref3.state;
    state.elements.popper.style.setProperty("--vkui_popper_max_height", "".concat(state.modifiersData.maxSize.height, "px"));
  }
};
var arrowModifier = {
  name: "arrow",
  options: {
    padding: ARROW_PADDING
  }
};
var sameWidthModifier = {
  name: "sameWidth",
  enabled: true,
  phase: "beforeWrite",
  requires: ["computeStyles"],
  fn: function fn(_ref4) {
    var state = _ref4.state;
    state.styles.popper.width = "".concat(state.rects.reference.width, "px");
  },
  effect: function effect(_ref5) {
    var state = _ref5.state;
    state.elements.popper.style.width = "".concat(state.elements.reference.offsetWidth, "px");
  }
};

/**
 * @see https://vkcom.github.io/VKUI/#/Popper
 */
var Popper = function Popper(_ref6) {
  var _styles$popper;
  var targetRef = _ref6.targetRef,
    children = _ref6.children,
    getRef = _ref6.getRef,
    forcePlacement = _ref6.forcePlacement,
    _ref6$placement = _ref6.placement,
    placement = _ref6$placement === void 0 ? "bottom-start" : _ref6$placement,
    onPlacementChange = _ref6.onPlacementChange,
    arrow = _ref6.arrow,
    arrowClassName = _ref6.arrowClassName,
    sameWidth = _ref6.sameWidth,
    _ref6$offsetDistance = _ref6.offsetDistance,
    offsetDistance = _ref6$offsetDistance === void 0 ? 8 : _ref6$offsetDistance,
    _ref6$offsetSkidding = _ref6.offsetSkidding,
    offsetSkidding = _ref6$offsetSkidding === void 0 ? 0 : _ref6$offsetSkidding,
    _ref6$forcePortal = _ref6.forcePortal,
    forcePortal = _ref6$forcePortal === void 0 ? true : _ref6$forcePortal,
    compStyles = _ref6.style,
    customModifiers = _ref6.customModifiers,
    renderContent = _ref6.renderContent,
    restProps = (0, _objectWithoutProperties2.default)(_ref6, _excluded);
  var _React$useState = React.useState(null),
    _React$useState2 = (0, _slicedToArray2.default)(_React$useState, 2),
    popperNode = _React$useState2[0],
    setPopperNode = _React$useState2[1];
  var _React$useState3 = React.useState(0),
    _React$useState4 = (0, _slicedToArray2.default)(_React$useState3, 2),
    smallTargetOffsetSkidding = _React$useState4[0],
    setSmallTargetOffsetSkidding = _React$useState4[1];
  var platform = (0, _usePlatform.usePlatform)();
  var setExternalRef = (0, _useExternRef.useExternRef)(getRef, setPopperNode);
  var modifiers = React.useMemo(function () {
    var modifiers = [preventOverflowModifier, {
      name: "offset",
      options: {
        offset: [arrow ? offsetSkidding - smallTargetOffsetSkidding : offsetSkidding, arrow ? offsetDistance + ARROW_HEIGHT : offsetDistance]
      }
    }, !forcePlacement ? flipModifier : null, maxSizeModifier, applyMaxSizeModifier].filter(function (e) {
      return e;
    });
    if (arrow) {
      modifiers.push(arrowModifier);
    }
    if (sameWidth) {
      modifiers.push(sameWidthModifier);
    }
    if (customModifiers) {
      modifiers.push.apply(modifiers, (0, _toConsumableArray2.default)(customModifiers));
    }
    return modifiers;
  }, [arrow, sameWidth, smallTargetOffsetSkidding, offsetSkidding, offsetDistance, customModifiers]);
  var _usePopper = (0, _reactPopper.usePopper)(targetRef.current, popperNode, {
      placement: forcePlacement || placement,
      modifiers: modifiers
    }),
    styles = _usePopper.styles,
    state = _usePopper.state,
    attributes = _usePopper.attributes;
  var resolvedPlacement = state === null || state === void 0 ? void 0 : state.placement;
  var isEdgePlacement = !!resolvedPlacement && resolvedPlacement.includes("-"); // true, если поппер отрисован с краю

  // Если поппер рисуется с краю, то нужно опционально сместить его в тех случаях, когда стрелка не дотягивается до
  // таргета из-за маленьких размеров последнего
  (0, _useIsomorphicLayoutEffect.useIsomorphicLayoutEffect)(function () {
    if (arrow && isEdgePlacement) {
      var _ref7, _targetRef$current, _targetRef$current2;
      var placementDirection = resolvedPlacement !== null && resolvedPlacement !== void 0 && resolvedPlacement.startsWith("bottom") || resolvedPlacement !== null && resolvedPlacement !== void 0 && resolvedPlacement.startsWith("top") ? "vertical" : "horizontal";
      var arrowSize = placementDirection === "vertical" ? ARROW_WIDTH : ARROW_HEIGHT;
      var targetSize = (_ref7 = placementDirection === "vertical" ? (_targetRef$current = targetRef.current) === null || _targetRef$current === void 0 ? void 0 : _targetRef$current.offsetWidth : (_targetRef$current2 = targetRef.current) === null || _targetRef$current2 === void 0 ? void 0 : _targetRef$current2.offsetHeight) !== null && _ref7 !== void 0 ? _ref7 : 0;

      // Сдвиг вдоль цели: у «-start» — назад, у «-end» — вперёд, иначе поппер уезжает от цели и стрелка упирается в
      // его край
      var isEndPlacement = !!(resolvedPlacement !== null && resolvedPlacement !== void 0 && resolvedPlacement.endsWith("-end"));
      if (targetSize < arrowSize + 2 * ARROW_PADDING) {
        setSmallTargetOffsetSkidding((ARROW_PADDING + arrowSize / 2) * (isEndPlacement ? -1 : 1));
      }
    } else {
      setSmallTargetOffsetSkidding(0);
    }
  }, [arrow, isEdgePlacement, resolvedPlacement]);
  React.useEffect(function () {
    if (resolvedPlacement) {
      onPlacementChange && onPlacementChange({
        placement: resolvedPlacement
      });
    }
  }, [onPlacementChange, resolvedPlacement]);
  var width = ((_styles$popper = styles.popper) === null || _styles$popper === void 0 ? void 0 : _styles$popper.width) || (compStyles === null || compStyles === void 0 ? void 0 : compStyles.width);
  var roundWidth = function roundWidth(value) {
    var decimal = value % 1;
    if (decimal >= 0.75) return Math.ceil(value);
    if (decimal >= 0.44) return Math.floor(value) + 0.5;
    return Math.floor(value);
  };
  var dropdown = (0, _jsxRuntime.createScopedElement)("div", (0, _extends2.default)({}, restProps, attributes.popper, {
    vkuiClass: (0, _getClassName.getClassName)("Popper", platform),
    ref: setExternalRef,
    style: (0, _objectSpread2.default)((0, _objectSpread2.default)((0, _objectSpread2.default)({}, compStyles), styles.popper), {}, {
      width: typeof width === 'number' ? roundWidth(width) : width !== null && width !== void 0 && width.includes('px') ? "".concat(roundWidth(+width.replace('px', '')), "px") : width
    })
  }), arrow && (0, _jsxRuntime.createScopedElement)(_PopperArrow.PopperArrow, {
    attributes: attributes.arrow,
    style: styles.arrow,
    arrowClassName: arrowClassName
  }), renderContent ? renderContent({
    className: "Popper__content"
  }) : (0, _jsxRuntime.createScopedElement)("div", {
    vkuiClass: "Popper__content"
  }, children));
  return (0, _jsxRuntime.createScopedElement)(_AppRootPortal.AppRootPortal, {
    forcePortal: forcePortal,
    vkuiClass: "PopperPortal"
  }, dropdown);
};
exports.Popper = Popper;
//# sourceMappingURL=Popper.js.map